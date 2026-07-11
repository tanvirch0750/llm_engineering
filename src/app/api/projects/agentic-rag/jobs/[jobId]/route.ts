import { getJob } from '@/features/projects/rag/server/jobs';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params;
  try {
    const job = await getJob(jobId);
    return job
      ? Response.json(job)
      : Response.json({ error: 'Job not found.' }, { status: 404 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Could not load job.' },
      { status: 500 },
    );
  }
}
