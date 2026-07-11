import { query } from '@/features/projects/rag/server/database';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ runId: string }> },
) {
  const { runId } = await params;
  try {
    const [run, results] = await Promise.all([
      query(
        `select id,status,progress,total_cases as "totalCases",completed_cases as "completedCases",aggregate_metrics as metrics,
        pipeline_config as "pipelineConfig",created_at as "createdAt" from rag_evaluation_runs where id=$1`,
        [runId],
      ),
      query(
        `select case_index as "caseIndex",category,question,generated_answer as answer,metrics,error from rag_evaluation_results
        where evaluation_run_id=$1 order by case_index`,
        [runId],
      ),
    ]);
    return run.rows[0]
      ? Response.json({ run: run.rows[0], results: results.rows })
      : Response.json({ error: 'Run not found.' }, { status: 404 });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : 'Could not load evaluation.',
      },
      { status: 500 },
    );
  }
}
