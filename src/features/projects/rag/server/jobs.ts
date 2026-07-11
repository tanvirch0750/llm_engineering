import { randomUUID } from 'node:crypto';
import { query, transaction } from './database';
import type { JobStatus } from '../types';

type JobRow = {
  id: string;
  type: 'ingestion' | 'evaluation';
  status: JobStatus['status'];
  payload: Record<string, unknown>;
  stage: string;
  progress: number;
  processed_items: number;
  total_items: number;
  error: string | null;
};

export async function enqueueJob(
  type: JobRow['type'],
  payload: Record<string, unknown>,
) {
  const result = await query<{ id: string }>(
    `insert into rag_jobs (type, payload) values ($1, $2::jsonb) returning id`,
    [type, JSON.stringify(payload)],
  );
  return result.rows[0].id;
}

export async function hasActiveJob(type: JobRow['type']) {
  const result = await query<{ exists: boolean }>(
    `select exists(select 1 from rag_jobs where type=$1 and status in ('queued','running')) as exists`,
    [type],
  );
  return result.rows[0].exists;
}

export async function getJob(id: string): Promise<JobStatus | null> {
  const result = await query<JobRow>(`select * from rag_jobs where id=$1`, [
    id,
  ]);
  const row = result.rows[0];
  return row
    ? {
        id: row.id,
        type: row.type,
        status: row.status,
        stage: row.stage,
        progress: row.progress,
        processedItems: row.processed_items,
        totalItems: row.total_items,
        error: row.error,
      }
    : null;
}

export async function claimJob(workerId: string = randomUUID()) {
  return transaction(async (client) => {
    const result =
      await client.query<JobRow>(`select * from rag_jobs where status='queued' order by created_at
      for update skip locked limit 1`);
    const job = result.rows[0];
    if (!job) return null;
    await client.query(
      `update rag_jobs set status='running', stage='starting', attempts=attempts+1,
      locked_by=$2, locked_at=now(), heartbeat_at=now(), started_at=coalesce(started_at,now()) where id=$1`,
      [job.id, workerId],
    );
    return job;
  });
}

export async function updateJob(
  id: string,
  stage: string,
  processed: number,
  total: number,
) {
  const progress = total
    ? Math.min(99, Math.round((processed / total) * 100))
    : 0;
  await query(
    `update rag_jobs set stage=$2, processed_items=$3, total_items=$4, progress=$5,
    heartbeat_at=now() where id=$1`,
    [id, stage, processed, total, progress],
  );
}

export async function completeJob(
  id: string,
  result: Record<string, unknown> = {},
) {
  await query(
    `update rag_jobs set status='completed', stage='completed', progress=100, result=$2::jsonb,
    completed_at=now(), heartbeat_at=now() where id=$1`,
    [id, JSON.stringify(result)],
  );
}

export async function failJob(id: string, error: unknown) {
  const message =
    error instanceof Error ? error.message : 'Unknown worker error';
  await query(
    `update rag_jobs set status='failed', stage='failed', error=$2, completed_at=now() where id=$1`,
    [id, message],
  );
}

export async function recoverStaleJobs(staleMinutes = 5) {
  const result = await query<{ id: string }>(
    `update rag_jobs set status='queued',stage='recovered',locked_by=null,locked_at=null,
    heartbeat_at=null where status='running' and coalesce(heartbeat_at,locked_at,started_at) < now() - ($1 * interval '1 minute') returning id`,
    [staleMinutes],
  );
  return result.rows.map((row) => row.id);
}
