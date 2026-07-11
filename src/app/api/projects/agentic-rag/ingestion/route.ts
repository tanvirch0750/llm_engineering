import { enqueueJob, hasActiveJob } from '@/features/projects/rag/server/jobs';
import { query } from '@/features/projects/rag/server/database';

export const runtime = 'nodejs';

export async function POST() {
  try {
    if (await hasActiveJob('ingestion'))
      return Response.json(
        { error: 'An ingestion job is already active.' },
        { status: 409 },
      );
    return Response.json(
      { jobId: await enqueueJob('ingestion', {}) },
      { status: 202 },
    );
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : 'Could not start ingestion.',
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const [indexResult, jobResult] = await Promise.all([
      query(`select r.id,r.status,r.stage,r.progress,r.documents_count as "documentsCount",r.chunks_count as "chunksCount",
        r.completed_at as "completedAt" from rag_index_state s left join rag_ingestion_runs r on r.id=s.active_ingestion_run_id where s.id=true`),
      query(`select id,type,status,stage,progress,processed_items as "processedItems",total_items as "totalItems",error
        from rag_jobs where type='ingestion' and status in ('queued','running') order by created_at desc limit 1`),
    ]);
    const index = indexResult.rows[0];
    return Response.json({
      index: index?.id ? index : null,
      activeJob: jobResult.rows[0] || null,
    });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : 'Could not load index.',
      },
      { status: 500 },
    );
  }
}
