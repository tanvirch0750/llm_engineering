import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { answerOnce } from './answering';
import { ragConfig } from './config';
import { query } from './database';
import { retrievalMetrics } from './evaluation-metrics';
import { updateJob } from './jobs';
import { getOpenAI, parseJson } from './openai';
import type { EvaluationCase, RetrievalMode } from '../types';

async function loadCases(): Promise<EvaluationCase[]> {
  const file = path.join(process.cwd(), 'demo-rag/evaluation/tests.jsonl');
  const content = await readFile(file, 'utf8');
  return content
    .trim()
    .split('\n')
    .map((line) => {
      const item = JSON.parse(line) as EvaluationCase & {
        required_keywords?: string[];
      };
      return {
        ...item,
        keywords: item.keywords || item.required_keywords || [],
      };
    });
}

async function judge(question: string, reference: string, answer: string) {
  const response = await getOpenAI().chat.completions.create({
    model: ragConfig.utilityModel,
    temperature: 0,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'Judge answer against reference. Return JSON scores accuracy, completeness, relevance, groundedness from 1-5 plus feedback string.',
      },
      {
        role: 'user',
        content: JSON.stringify({ question, reference, answer }),
      },
    ],
  });
  return parseJson<Record<string, number | string>>(
    response.choices[0].message.content || '{}',
  );
}

export async function runEvaluation(
  jobId: string,
  evaluationRunId: string,
  mode: RetrievalMode,
) {
  const cases = await loadCases();
  await query(
    `update rag_evaluation_runs set status='running',started_at=now(),total_cases=$2 where id=$1`,
    [evaluationRunId, cases.length],
  );
  const totals: Record<string, number> = {
    mrr: 0,
    ndcg: 0,
    keywordCoverage: 0,
    accuracy: 0,
    completeness: 0,
    relevance: 0,
    groundedness: 0,
  };
  const categoryTotals = new Map<
    string,
    { count: number; mrr: number; accuracy: number }
  >();
  for (let index = 0; index < cases.length; index++) {
    const test = cases[index];
    const started = Date.now();
    const category = categoryTotals.get(test.category) || {
      count: 0,
      mrr: 0,
      accuracy: 0,
    };
    category.count += 1;
    try {
      const result = await answerOnce(test.question, mode);
      const retrieval = retrievalMetrics(result.contexts, test.keywords);
      const scores = await judge(
        test.question,
        test.reference_answer,
        result.answer,
      );
      const metrics = {
        ...retrieval,
        accuracy: Number(scores.accuracy || 0),
        completeness: Number(scores.completeness || 0),
        relevance: Number(scores.relevance || 0),
        groundedness: Number(scores.groundedness || 0),
        citationValidity: result.citations.length ? 1 : 0,
      };
      for (const key of Object.keys(totals))
        totals[key] += Number(metrics[key as keyof typeof metrics] || 0);
      category.mrr += metrics.mrr;
      category.accuracy += metrics.accuracy;
      await query(
        `insert into rag_evaluation_results(evaluation_run_id,case_index,category,question,required_keywords,reference_answer,
        generated_answer,retrieved_contexts,citations,agent_trace,metrics,judge_feedback,timings) values($1,$2,$3,$4,$5::jsonb,$6,$7,$8::jsonb,$9::jsonb,$10::jsonb,$11::jsonb,$12::jsonb,$13::jsonb)`,
        [
          evaluationRunId,
          index,
          test.category,
          test.question,
          JSON.stringify(test.keywords),
          test.reference_answer,
          result.answer,
          JSON.stringify(result.contexts),
          JSON.stringify(result.citations),
          JSON.stringify(result.trace),
          JSON.stringify(metrics),
          JSON.stringify(scores),
          JSON.stringify({ totalMs: Date.now() - started }),
        ],
      );
    } catch (error) {
      await query(
        `insert into rag_evaluation_results(evaluation_run_id,case_index,category,question,required_keywords,reference_answer,error)
        values($1,$2,$3,$4,$5::jsonb,$6,$7)`,
        [
          evaluationRunId,
          index,
          test.category,
          test.question,
          JSON.stringify(test.keywords),
          test.reference_answer,
          error instanceof Error ? error.message : 'Case failed',
        ],
      );
    }
    categoryTotals.set(test.category, category);
    const completed = index + 1;
    const aggregate = {
      ...Object.fromEntries(
        Object.entries(totals).map(([key, value]) => [key, value / completed]),
      ),
      categoryMetrics: [...categoryTotals.entries()].map(([name, values]) => ({
        category: name,
        mrr: values.mrr / values.count,
        accuracy: values.accuracy / values.count,
      })),
    };
    await query(
      `update rag_evaluation_runs set progress=$2,completed_cases=$3,aggregate_metrics=$4::jsonb where id=$1`,
      [
        evaluationRunId,
        Math.round((completed / cases.length) * 100),
        completed,
        JSON.stringify(aggregate),
      ],
    );
    await updateJob(
      jobId,
      `Evaluating ${test.category}`,
      completed,
      cases.length,
    );
  }
  await query(
    `update rag_evaluation_runs set status='completed',progress=100,completed_at=now() where id=$1`,
    [evaluationRunId],
  );
  return { evaluationRunId, cases: cases.length };
}
