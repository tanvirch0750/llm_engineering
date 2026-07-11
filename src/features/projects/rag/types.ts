export type RetrievalMode = 'agent' | 'hybrid' | 'dense' | 'sparse';

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type RetrievedContext = {
  chunkId: string;
  documentId: string;
  source: string;
  category: string;
  title: string;
  headline: string;
  content: string;
  denseScore?: number;
  sparseScore?: number;
  fusionScore?: number;
  rerankScore?: number;
};

export type TraceStep = {
  step: number;
  action: string;
  result: string;
  durationMs: number;
};

export type JobStatus = {
  id: string;
  type: 'ingestion' | 'evaluation';
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  stage: string;
  progress: number;
  processedItems: number;
  totalItems: number;
  error: string | null;
};

export type EvaluationCase = {
  question: string;
  keywords: string[];
  reference_answer: string;
  category: string;
};
