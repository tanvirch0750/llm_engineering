import { loadEnvConfig } from '@next/env';

import { completeJob, claimJob, failJob, recoverStaleJobs } from './jobs';
import { runIngestion } from './ingestion';
import { runEvaluation } from './evaluation';
import type { RetrievalMode } from '../types';

const workerId = `rag-worker-${process.pid}`;
loadEnvConfig(process.cwd());

async function tick() {
  const job = await claimJob(workerId);
  if (!job) return;
  try {
    const result =
      job.type === 'ingestion'
        ? await runIngestion(job.id)
        : await runEvaluation(
            job.id,
            String(job.payload.evaluationRunId),
            (job.payload.mode || 'agent') as RetrievalMode,
          );
    await completeJob(job.id, result);
  } catch (error) {
    await failJob(job.id, error);
  }
}

async function main() {
  console.log(`RAG worker started: ${workerId}`);
  const recovered = await recoverStaleJobs();
  if (recovered.length)
    console.log(`Recovered ${recovered.length} stale job(s).`);
  for (;;) {
    try {
      await tick();
    } catch (error) {
      console.error(
        'Worker polling failed:',
        error instanceof Error ? error.message : error,
      );
    }
    await new Promise((resolve) =>
      setTimeout(resolve, Number(process.env.RAG_WORKER_POLL_MS || 2000)),
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
