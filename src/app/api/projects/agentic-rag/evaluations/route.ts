import { query, transaction } from '@/features/projects/rag/server/database';
import { hasActiveJob } from '@/features/projects/rag/server/jobs';
import type { RetrievalMode } from '@/features/projects/rag/types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    if (await hasActiveJob('evaluation'))
      return Response.json(
        { error: 'An evaluation is already active.' },
        { status: 409 },
      );
    const body = (await request.json().catch(() => ({}))) as {
      mode?: RetrievalMode;
    };
    const mode = ['agent', 'hybrid', 'dense', 'sparse'].includes(
      String(body.mode),
    )
      ? body.mode!
      : 'agent';
    const result = await transaction(async (client) => {
      const run = await client.query<{ id: string }>(
        `insert into rag_evaluation_runs(status,pipeline_config,model_config)
        values('queued',$1::jsonb,$2::jsonb) returning id`,
        [JSON.stringify({ mode }), JSON.stringify({ provider: 'OpenAI' })],
      );
      const job = await client.query<{ id: string }>(
        `insert into rag_jobs(type,payload) values('evaluation',$1::jsonb) returning id`,
        [JSON.stringify({ evaluationRunId: run.rows[0].id, mode })],
      );
      await client.query(
        `update rag_evaluation_runs set job_id=$2 where id=$1`,
        [run.rows[0].id, job.rows[0].id],
      );
      return { runId: run.rows[0].id, jobId: job.rows[0].id };
    });
    return Response.json(result, { status: 202 });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Could not start evaluation.',
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const result =
      await query(`select id,status,progress,total_cases as "totalCases",completed_cases as "completedCases",
      aggregate_metrics as metrics,pipeline_config as "pipelineConfig",created_at as "createdAt" from rag_evaluation_runs order by created_at desc limit 20`);
    return Response.json({ runs: result.rows });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Could not load evaluations.',
      },
      { status: 500 },
    );
  }
}
