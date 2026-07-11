import { ragConfig } from './config';
import { query, toVector } from './database';
import { getOpenAI, parseJson } from './openai';
import type { RetrievedContext, RetrievalMode } from '../types';
import type { ProcessedQuery } from './query-processing';

type Candidate = RetrievedContext & { rank?: number };

async function embedding(text: string) {
  const result = await getOpenAI().embeddings.create({
    model: ragConfig.embeddingModel,
    input: text,
    dimensions: ragConfig.embeddingDimensions,
  });
  return result.data[0].embedding;
}

async function selectDocuments(text: string) {
  const vector = toVector(await embedding(text));
  const result = await query<{ id: string }>(
    `select d.id from rag_documents d join rag_index_state s on s.active_ingestion_run_id=d.ingestion_run_id
    order by (d.embedding <=> $1::vector) - least(ts_rank_cd(d.search_vector,websearch_to_tsquery('english',$2)),0.5) limit 10`,
    [vector, text],
  );
  return result.rows.map((row) => row.id);
}

async function dense(
  text: string,
  documentIds: string[] = [],
): Promise<Candidate[]> {
  const vector = toVector(await embedding(text));
  const result = await query<Candidate & { dense_score: number }>(
    `select c.id as "chunkId",d.id as "documentId",d.source,d.category,d.title,
    c.headline,c.content,1-(c.embedding <=> $1::vector) as dense_score from rag_chunks c join rag_documents d on d.id=c.document_id
    join rag_index_state s on s.active_ingestion_run_id=c.ingestion_run_id where (cardinality($2::uuid[])=0 or c.document_id=any($2::uuid[]))
    order by c.embedding <=> $1::vector limit ${ragConfig.denseLimit}`,
    [vector, documentIds],
  );
  return result.rows.map((row, rank) => ({
    ...row,
    denseScore: Number(row.dense_score),
    rank: rank + 1,
  }));
}

async function sparse(
  text: string,
  documentIds: string[] = [],
): Promise<Candidate[]> {
  const result = await query<Candidate & { sparse_score: number }>(
    `with search as (
      select websearch_to_tsquery('english', array_to_string(tsvector_to_array(to_tsvector('english',$1)), ' OR ')) as terms
    ) select c.id as "chunkId",d.id as "documentId",d.source,d.category,d.title,
    c.headline,c.content,ts_rank_cd(c.search_vector,search.terms) as sparse_score
    from rag_chunks c join rag_documents d on d.id=c.document_id join rag_index_state s on s.active_ingestion_run_id=c.ingestion_run_id
    cross join search where c.search_vector @@ search.terms and (cardinality($2::uuid[])=0 or c.document_id=any($2::uuid[]))
    order by sparse_score desc limit ${ragConfig.sparseLimit}`,
    [text, documentIds],
  );
  return result.rows.map((row, rank) => ({
    ...row,
    sparseScore: Number(row.sparse_score),
    rank: rank + 1,
  }));
}

function fuse(resultSets: Array<{ results: Candidate[]; weight: number }>) {
  const fused = new Map<string, Candidate>();
  for (const { results, weight } of resultSets)
    results.forEach((item, index) => {
      const current = fused.get(item.chunkId) || { ...item, fusionScore: 0 };
      current.fusionScore =
        (current.fusionScore || 0) + weight / (ragConfig.rrfK + index + 1);
      current.denseScore ??= item.denseScore;
      current.sparseScore ??= item.sparseScore;
      fused.set(item.chunkId, current);
    });
  return [...fused.values()].sort(
    (a, b) => (b.fusionScore || 0) - (a.fusionScore || 0),
  );
}

async function rerank(question: string, candidates: Candidate[]) {
  const shortlist = candidates.slice(0, 25);
  if (shortlist.length <= ragConfig.finalContextLimit) return shortlist;
  try {
    const response = await getOpenAI().chat.completions.create({
      model: ragConfig.utilityModel,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Rank evidence for question. Return JSON {rankings:[{id,score}]} with score 0-100. Favor coverage, exact facts and source diversity.`,
        },
        {
          role: 'user',
          content: JSON.stringify({
            question,
            candidates: shortlist.map((c) => ({
              id: c.chunkId,
              source: c.source,
              text: c.content.slice(0, 2500),
            })),
          }),
        },
      ],
    });
    const parsed = parseJson<{ rankings: { id: string; score: number }[] }>(
      response.choices[0].message.content || '{}',
    );
    const scores = new Map(
      parsed.rankings?.map((item) => [item.id, item.score]) || [],
    );
    return shortlist
      .map((item) => ({ ...item, rerankScore: scores.get(item.chunkId) || 0 }))
      .sort((a, b) => (b.rerankScore || 0) - (a.rerankScore || 0))
      .slice(0, ragConfig.finalContextLimit);
  } catch {
    return shortlist.slice(0, ragConfig.finalContextLimit);
  }
}

export async function retrieve(processed: ProcessedQuery, mode: RetrievalMode) {
  const queries = [
    ...new Set([
      processed.original,
      processed.standalone,
      ...processed.expansions,
    ]),
  ];
  const documentIds = processed.needsHierarchy
    ? await selectDocuments(processed.standalone)
    : [];
  const sets: Array<{ results: Candidate[]; weight: number }> = [];
  for (let index = 0; index < queries.length; index++) {
    const weight = index === 0 ? 1 : index === 1 ? 0.9 : 0.7;
    if (mode !== 'sparse')
      sets.push({ results: await dense(queries[index], documentIds), weight });
    if (mode !== 'dense')
      sets.push({ results: await sparse(queries[index], documentIds), weight });
  }
  if (documentIds.length) {
    const fallback =
      mode === 'sparse'
        ? await sparse(processed.standalone)
        : await dense(processed.standalone);
    sets.push({ results: fallback.slice(0, 10), weight: 0.6 });
  }
  const candidates = fuse(sets);
  return rerank(processed.standalone, candidates);
}
