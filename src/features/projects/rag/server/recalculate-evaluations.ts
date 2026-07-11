import { loadEnvConfig } from '@next/env';

import type { RetrievedContext } from '../types';
import { getPool } from './database';
import { retrievalMetrics } from './evaluation-metrics';

type ResultRow = {
  id: string;
  evaluation_run_id: string;
  category: string;
  required_keywords: string[];
  retrieved_contexts: RetrievedContext[];
  metrics: Record<string, number>;
};

loadEnvConfig(process.cwd());

async function main() {
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query('begin');
    const runs = await client.query<{ id: string }>(
      "select id from rag_evaluation_runs where status='completed'",
    );

    for (const run of runs.rows) {
      const result = await client.query<ResultRow>(
        `select id,evaluation_run_id,category,required_keywords,retrieved_contexts,metrics
        from rag_evaluation_results where evaluation_run_id=$1 order by case_index`,
        [run.id],
      );
      const totals = {
        mrr: 0,
        ndcg: 0,
        keywordCoverage: 0,
        accuracy: 0,
        completeness: 0,
        relevance: 0,
        groundedness: 0,
      };
      const categories = new Map<
        string,
        { count: number; mrr: number; accuracy: number }
      >();

      for (const row of result.rows) {
        const retrieval = retrievalMetrics(
          row.retrieved_contexts || [],
          row.required_keywords || [],
        );
        const metrics: Record<string, number> = {
          ...row.metrics,
          ...retrieval,
        };
        await client.query(
          'update rag_evaluation_results set metrics=$2::jsonb where id=$1',
          [row.id, JSON.stringify(metrics)],
        );

        for (const key of Object.keys(totals) as Array<keyof typeof totals>)
          totals[key] += Number(metrics[key] || 0);
        const category = categories.get(row.category) || {
          count: 0,
          mrr: 0,
          accuracy: 0,
        };
        category.count += 1;
        category.mrr += retrieval.mrr;
        category.accuracy += Number(metrics.accuracy || 0);
        categories.set(row.category, category);
      }

      const count = Math.max(result.rows.length, 1);
      const aggregate = {
        ...Object.fromEntries(
          Object.entries(totals).map(([key, value]) => [key, value / count]),
        ),
        categoryMetrics: [...categories.entries()].map(
          ([category, values]) => ({
            category,
            mrr: values.mrr / values.count,
            accuracy: values.accuracy / values.count,
          }),
        ),
      };
      await client.query(
        'update rag_evaluation_runs set aggregate_metrics=$2::jsonb where id=$1',
        [run.id, JSON.stringify(aggregate)],
      );
    }

    await client.query('commit');
    console.log(
      `Recalculated ${runs.rows.length} completed evaluation run(s).`,
    );
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
