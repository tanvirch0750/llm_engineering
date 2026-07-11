import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { ragConfig } from './config';
import {
  checksum,
  chunkMarkdown,
  titleFromMarkdown,
  type SourceDocument,
} from './chunking';
import { query, toVector, transaction } from './database';
import { updateJob } from './jobs';
import { getOpenAI, parseJson } from './openai';

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const full = path.join(directory, entry.name);
      return entry.isDirectory()
        ? walk(full)
        : entry.name.endsWith('.md')
          ? [full]
          : [];
    }),
  );
  return nested.flat();
}

async function loadDocuments(): Promise<SourceDocument[]> {
  const files = await walk(ragConfig.knowledgeBasePath);
  return Promise.all(
    files.map(async (file) => {
      const content = await readFile(file, 'utf8');
      const source = path
        .relative(ragConfig.knowledgeBasePath, file)
        .split(path.sep)
        .join('/');
      return {
        source,
        category: source.split('/')[0],
        title: titleFromMarkdown(content, path.basename(file)),
        content,
        checksum: checksum(content),
      };
    }),
  );
}

async function enrich(text: string, heading: string) {
  const fallback = {
    headline: heading,
    summary: text.replace(/\s+/g, ' ').trim().slice(0, 300),
  };

  try {
    const completion = await getOpenAI().chat.completions.create({
      model: ragConfig.utilityModel,
      response_format: { type: 'json_object' },
      temperature: 0,
      messages: [
        {
          role: 'system',
          content:
            'Return JSON with concise headline and search-oriented summary. Preserve names, dates, prices, and identifiers.',
        },
        { role: 'user', content: text.slice(0, 10000) },
      ],
    });
    const parsed = parseJson<Record<string, unknown>>(
      completion.choices[0].message.content || '{}',
    );
    const headline =
      typeof parsed.headline === 'string' ? parsed.headline.trim() : '';
    const summary =
      typeof parsed.summary === 'string' ? parsed.summary.trim() : '';

    return {
      headline: headline || fallback.headline,
      summary: summary || fallback.summary,
    };
  } catch {
    return fallback;
  }
}

async function embed(inputs: string[]) {
  const result = await getOpenAI().embeddings.create({
    model: ragConfig.embeddingModel,
    input: inputs,
    dimensions: ragConfig.embeddingDimensions,
  });
  return result.data
    .sort((a, b) => a.index - b.index)
    .map((item) => item.embedding);
}

export async function runIngestion(jobId: string) {
  const run = await query<{ id: string }>(
    `insert into rag_ingestion_runs(status,stage,started_at,configuration)
    values('running','reading',now(),$1::jsonb) returning id`,
    [JSON.stringify({ embeddingModel: ragConfig.embeddingModel })],
  );
  const runId = run.rows[0].id;
  try {
    const documents = await loadDocuments();
    await query(`update rag_ingestion_runs set total_items=$2 where id=$1`, [
      runId,
      documents.length,
    ]);
    const categorySummaries = new Map<string, string[]>();
    let chunkCount = 0;

    for (
      let documentIndex = 0;
      documentIndex < documents.length;
      documentIndex++
    ) {
      const document = documents[documentIndex];
      await updateJob(
        jobId,
        `Processing ${document.source}`,
        documentIndex,
        documents.length,
      );
      const rawChunks = chunkMarkdown(document.content);
      const enriched: Array<
        ReturnType<typeof chunkMarkdown>[number] & {
          headline: string;
          summary: string;
        }
      > = [];
      for (const chunk of rawChunks)
        enriched.push({
          ...chunk,
          ...(await enrich(chunk.content, chunk.heading)),
        });
      const documentSummary = enriched
        .map((chunk) => `${chunk.headline}: ${chunk.summary}`)
        .join('\n')
        .slice(0, 12000);
      const texts = [
        `${document.title}\n${documentSummary}`,
        ...enriched.map(
          (chunk) =>
            `${document.title}\n${chunk.headline}\n${chunk.summary}\n${chunk.content}`,
        ),
      ];
      const embeddings = await embed(texts);
      await transaction(async (client) => {
        const inserted = await client.query<{ id: string }>(
          `insert into rag_documents
          (ingestion_run_id,source,category,title,content,summary,checksum,embedding) values($1,$2,$3,$4,$5,$6,$7,$8::vector) returning id`,
          [
            runId,
            document.source,
            document.category,
            document.title,
            document.content,
            documentSummary,
            document.checksum,
            toVector(embeddings[0]),
          ],
        );
        for (let index = 0; index < enriched.length; index++) {
          const chunk = enriched[index];
          await client.query(
            `insert into rag_chunks(document_id,ingestion_run_id,chunk_index,headline,summary,content,
            contextualized_content,token_count,embedding,metadata) values($1,$2,$3,$4,$5,$6,$7,$8,$9::vector,$10::jsonb)`,
            [
              inserted.rows[0].id,
              runId,
              chunk.index,
              chunk.headline,
              chunk.summary,
              chunk.content,
              texts[index + 1],
              Math.ceil(chunk.content.length / 4),
              toVector(embeddings[index + 1]),
              JSON.stringify({ heading: chunk.heading }),
            ],
          );
        }
      });
      chunkCount += enriched.length;
      categorySummaries.set(document.category, [
        ...(categorySummaries.get(document.category) || []),
        `${document.title}: ${documentSummary}`,
      ]);
    }

    await updateJob(
      jobId,
      'Building category hierarchy',
      documents.length,
      documents.length + categorySummaries.size,
    );
    for (const [category, summaries] of categorySummaries) {
      const summary = summaries.join('\n').slice(0, 20000);
      const [embedding] = await embed([`${category}\n${summary}`]);
      await query(
        `insert into rag_category_summaries(ingestion_run_id,category,summary,document_count,embedding)
        values($1,$2,$3,$4,$5::vector)`,
        [runId, category, summary, summaries.length, toVector(embedding)],
      );
    }
    await transaction(async (client) => {
      await client.query(
        `update rag_index_state set active_ingestion_run_id=$1, activated_at=now() where id=true`,
        [runId],
      );
      await client.query(
        `update rag_ingestion_runs set status='completed',stage='completed',progress=100,processed_items=$2,
        documents_count=$2,chunks_count=$3,completed_at=now() where id=$1`,
        [runId, documents.length, chunkCount],
      );
    });
    return { runId, documents: documents.length, chunks: chunkCount };
  } catch (error) {
    await query(
      `update rag_ingestion_runs set status='failed',stage='failed',error=$2,completed_at=now() where id=$1`,
      [runId, error instanceof Error ? error.message : 'Ingestion failed'],
    );
    throw error;
  }
}
