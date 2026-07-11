'use client';

import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ReactMarkdown from 'react-markdown';
import {
  Bot,
  BrainCircuit,
  Database,
  FileSearch,
  FlaskConical,
  LoaderCircle,
  Send,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Progress, ProgressLabel } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import type {
  ChatMessage,
  JobStatus,
  RetrievedContext,
  RetrievalMode,
  TraceStep,
} from '../types';

type IndexState = {
  id: string;
  documentsCount: number;
  chunksCount: number;
  completedAt: string;
} | null;
type EvaluationMetrics = {
  mrr?: number;
  ndcg?: number;
  keywordCoverage?: number;
  accuracy?: number;
  completeness?: number;
  relevance?: number;
  groundedness?: number;
  categoryMetrics?: Array<{ category: string; mrr: number; accuracy: number }>;
};
type EvalRun = {
  id: string;
  status: string;
  progress: number;
  totalCases: number;
  completedCases: number;
  metrics: EvaluationMetrics;
  pipelineConfig: { mode: string };
  createdAt: string;
};

const panel =
  'border-[4px] border-border bg-card p-5 shadow-[6px_6px_0_0_#111]';

async function jsonRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  const contentType = response.headers.get('content-type') || '';

  if (!contentType.includes('application/json')) {
    throw new Error(
      `API returned ${response.status} ${response.statusText} instead of JSON.`,
    );
  }

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data as T;
}

export function RagWorkspace() {
  const [index, setIndex] = useState<IndexState>(null);
  const [job, setJob] = useState<JobStatus | null>(null);
  const [runs, setRuns] = useState<EvalRun[]>([]);
  const [evaluationJob, setEvaluationJob] = useState<JobStatus | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<RetrievalMode>('agent');
  const [contexts, setContexts] = useState<RetrievedContext[]>([]);
  const [trace, setTrace] = useState<TraceStep[]>([]);
  const [queryInfo, setQueryInfo] = useState<{
    standalone?: string;
    expansions?: string[];
  }>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    const [indexData, evaluationData] = await Promise.all([
      jsonRequest<{ index: IndexState; activeJob: JobStatus | null }>(
        '/api/projects/agentic-rag/ingestion',
      ),
      jsonRequest<{ runs: EvalRun[] }>('/api/projects/agentic-rag/evaluations'),
    ]);
    setIndex(indexData.index);
    setJob(indexData.activeJob);
    setRuns(evaluationData.runs);
  };
  // Initial fetch synchronizes client workspace with durable server state.

  useEffect(() => {
    loadDashboard().catch((cause) => setError(cause.message));
  }, []);

  useEffect(() => {
    const active = job || evaluationJob;
    if (!active || !['queued', 'running'].includes(active.status)) return;
    const timer = window.setInterval(async () => {
      try {
        const next = await jsonRequest<JobStatus>(
          `/api/projects/agentic-rag/jobs?jobId=${encodeURIComponent(active.id)}`,
        );
        if (active.type === 'ingestion') setJob(next);
        else setEvaluationJob(next);
        if (['completed', 'failed'].includes(next.status))
          await loadDashboard();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Polling failed.');
      }
    }, 1500);
    return () => window.clearInterval(timer);
  }, [job, evaluationJob]);

  async function startIngestion() {
    setError('');
    try {
      const result = await jsonRequest<{ jobId: string }>(
        '/api/projects/agentic-rag/ingestion',
        { method: 'POST' },
      );
      setJob({
        id: result.jobId,
        type: 'ingestion',
        status: 'queued',
        stage: 'queued',
        progress: 0,
        processedItems: 0,
        totalItems: 0,
        error: null,
      });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Could not start ingestion.',
      );
    }
  }

  async function startEvaluation() {
    setError('');
    try {
      const result = await jsonRequest<{ jobId: string }>(
        '/api/projects/agentic-rag/evaluations',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode }),
        },
      );
      setEvaluationJob({
        id: result.jobId,
        type: 'evaluation',
        status: 'queued',
        stage: 'queued',
        progress: 0,
        processedItems: 0,
        totalItems: 0,
        error: null,
      });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Could not start evaluation.',
      );
    }
  }

  async function sendMessage() {
    const message = input.trim();
    if (!message || busy) return;
    const history = messages;
    setInput('');
    setBusy(true);
    setError('');
    setContexts([]);
    setTrace([]);
    setMessages([
      ...history,
      { role: 'user', content: message },
      { role: 'assistant', content: '' },
    ]);
    try {
      const response = await fetch('/api/projects/agentic-rag/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, mode }),
      });
      if (!response.ok || !response.body) {
        const data = await response.json();
        throw new Error(data.error || 'Chat failed.');
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';
        for (const block of events) {
          const event = block.match(/^event: (.+)$/m)?.[1];
          const raw = block.match(/^data: (.+)$/m)?.[1];
          if (!event || !raw) continue;
          const data = JSON.parse(raw);
          if (event === 'query') setQueryInfo(data);
          if (event === 'trace') setTrace(data);
          if (event === 'contexts') setContexts(data);
          if (event === 'answer')
            setMessages((current) =>
              current.map((item, index) =>
                index === current.length - 1
                  ? { ...item, content: item.content + data }
                  : item,
              ),
            );
          if (event === 'error') throw new Error(data.message);
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Chat failed.');
      setMessages((current) =>
        current.map((item, index) =>
          index === current.length - 1
            ? { ...item, content: 'Response failed. Try again.' }
            : item,
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  const latest = runs[0];
  const metrics = latest?.metrics || {};
  const categoryData = metrics.categoryMetrics || [];
  return (
    <div className="space-y-8">
      {error && (
        <div className="border-[3px] border-border bg-destructive px-4 py-3 font-bold text-destructive-foreground">
          {error}
        </div>
      )}
      <section className={`${panel} bg-[#DDF8F2]`}>
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Database className="size-5" />
              <span className="font-black uppercase tracking-widest">
                Knowledge index
              </span>
            </div>
            <h3 className="text-2xl font-black">
              {index
                ? `${index.documentsCount} documents / ${index.chunksCount} chunks`
                : 'No active index'}
            </h3>
            <p className="font-semibold text-muted-foreground">
              pgvector HNSW + PostgreSQL sparse FTS
            </p>
          </div>
          <Dialog>
            <DialogTrigger
              render={
                <Button className="border-[3px] border-border font-black uppercase shadow-[3px_3px_0_0_#111]" />
              }
            >
              Rebuild knowledge base
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Rebuild entire index?</DialogTitle>
                <DialogDescription>
                  New index becomes active only after every document and
                  embedding succeeds. OpenAI usage charges apply.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Cancel
                </DialogClose>
                <DialogClose render={<Button onClick={startIngestion} />}>
                  Yes, rebuild
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        {job && (
          <div className="mt-5">
            <Progress value={job.progress}>
              <ProgressLabel>{job.stage}</ProgressLabel>
              <span className="ml-auto text-sm tabular-nums">
                {job.progress}%
              </span>
            </Progress>
            <p className="mt-2 text-sm font-semibold">
              {job.processedItems}/{job.totalItems || '?'} processed{' '}
              {job.error && `- ${job.error}`}
            </p>
          </div>
        )}
      </section>

      <section className={panel}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 font-black uppercase tracking-widest">
              <FlaskConical className="size-5" />
              RAG Evaluation Dashboard
            </div>
            <p className="mt-2 font-semibold text-muted-foreground">
              One run evaluates retrieval and answer quality across 150 tests
            </p>
          </div>
          <Button
            onClick={startEvaluation}
            disabled={
              !index ||
              Boolean(
                evaluationJob &&
                ['queued', 'running'].includes(evaluationJob.status),
              )
            }
            className="font-black uppercase"
          >
            Run evaluation
          </Button>
        </div>
        {evaluationJob && (
          <div className="mt-5">
            <Progress value={evaluationJob.progress}>
              <ProgressLabel>{evaluationJob.stage}</ProgressLabel>
              <span className="ml-auto text-sm tabular-nums">
                {evaluationJob.progress}%
              </span>
            </Progress>
          </div>
        )}

        {latest && (
          <div className="mt-8 space-y-10">
            <div>
              <h3 className="text-xl font-black uppercase">
                Retrieval Evaluation
              </h3>
              <div className="mt-4 grid gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                  {[
                    [
                      'Mean Reciprocal Rank (MRR)',
                      metrics.mrr?.toFixed(4) ?? '0.0000',
                    ],
                    [
                      'Normalized DCG (nDCG)',
                      metrics.ndcg?.toFixed(4) ?? '0.0000',
                    ],
                    [
                      'Keyword Coverage',
                      `${(metrics.keywordCoverage ?? 0).toFixed(1)}%`,
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="border-[3px] border-border border-l-[8px] border-l-emerald-500 bg-background p-4"
                    >
                      <p className="text-sm font-bold text-muted-foreground">
                        {label}
                      </p>
                      <p className="mt-1 text-3xl font-black text-emerald-700">
                        {value}
                      </p>
                    </div>
                  ))}
                  {latest.status === 'completed' && (
                    <div className="border-2 border-emerald-700 bg-emerald-100 p-3 text-center font-black text-emerald-900">
                      Evaluation Complete: {latest.completedCases} tests
                    </div>
                  )}
                </div>
                <div className="h-[360px] border-[3px] border-border bg-[#172033] p-3 text-white">
                  <p className="mb-2 text-center font-black">
                    Average MRR by Category
                  </p>
                  <ResponsiveContainer>
                    <BarChart data={categoryData}>
                      <CartesianGrid stroke="#475569" />
                      <XAxis dataKey="category" fontSize={10} stroke="#fff" />
                      <YAxis domain={[0, 1]} stroke="#fff" />
                      <Tooltip />
                      <Bar dataKey="mrr" fill="#6366F1" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-black uppercase">
                Answer Evaluation
              </h3>
              <div className="mt-4 grid gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                  {[
                    ['Accuracy', `${(metrics.accuracy ?? 0).toFixed(2)}/5`],
                    [
                      'Completeness',
                      `${(metrics.completeness ?? 0).toFixed(2)}/5`,
                    ],
                    ['Relevance', `${(metrics.relevance ?? 0).toFixed(2)}/5`],
                    [
                      'Groundedness',
                      `${(metrics.groundedness ?? 0).toFixed(2)}/5`,
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="border-[3px] border-border border-l-[8px] border-l-indigo-500 bg-background p-4"
                    >
                      <p className="text-sm font-bold text-muted-foreground">
                        {label}
                      </p>
                      <p className="mt-1 text-3xl font-black text-indigo-700">
                        {value}
                      </p>
                    </div>
                  ))}
                  {latest.status === 'completed' && (
                    <div className="border-2 border-emerald-700 bg-emerald-100 p-3 text-center font-black text-emerald-900">
                      Evaluation Complete: {latest.completedCases} tests
                    </div>
                  )}
                </div>
                <div className="h-[420px] border-[3px] border-border bg-[#172033] p-3 text-white">
                  <p className="mb-2 text-center font-black">
                    Average Accuracy by Category
                  </p>
                  <ResponsiveContainer>
                    <BarChart data={categoryData}>
                      <CartesianGrid stroke="#475569" />
                      <XAxis dataKey="category" fontSize={10} stroke="#fff" />
                      <YAxis domain={[1, 5]} stroke="#fff" />
                      <Tooltip />
                      <Bar dataKey="accuracy" fill="#6366F1" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(340px,.8fr)]">
        <div className={`${panel} flex min-h-[650px] flex-col`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-border pb-4">
            <div className="flex items-center gap-2 font-black uppercase">
              <Bot />
              Knowledge chat
            </div>
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value as RetrievalMode)}
              className="border-[3px] border-border bg-background px-3 py-2 font-black uppercase"
            >
              <option value="agent">Agent</option>
              <option value="hybrid">Hybrid</option>
              <option value="dense">Dense</option>
              <option value="sparse">Sparse</option>
            </select>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto py-5">
            {messages.length === 0 && (
              <div className="grid h-full place-content-center text-center">
                <BrainCircuit className="mx-auto size-12" />
                <h3 className="mt-3 text-2xl font-black">
                  Ask across company knowledge
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Try a comparison, contract lookup, or cross-document summary.
                </p>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[90%] border-[3px] border-border p-4 ${message.role === 'user' ? 'ml-auto bg-[#FFE45E]' : 'bg-[#EAF0FF]'}`}
              >
                <div className="space-y-3 leading-7 [&_h1]:text-2xl [&_h1]:font-black [&_h2]:text-xl [&_h2]:font-black [&_h3]:text-lg [&_h3]:font-bold [&_ol]:ml-6 [&_ol]:list-decimal [&_p]:my-2 [&_strong]:font-black [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:p-2 [&_th]:border [&_th]:border-border [&_th]:p-2 [&_ul]:ml-6 [&_ul]:list-disc">
                  <ReactMarkdown>
                    {message.content || 'Thinking...'}
                  </ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 border-t-[3px] border-border pt-4">
            <Textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={!index || busy}
              placeholder={
                index
                  ? 'Ask the knowledge base...'
                  : 'Build index before chatting'
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
            />
            <Button
              size="icon"
              className="h-auto w-14"
              disabled={!input.trim() || busy || !index}
              onClick={sendMessage}
            >
              {busy ? <LoaderCircle className="animate-spin" /> : <Send />}
            </Button>
          </div>
        </div>
        <aside className="space-y-6">
          <div className={panel}>
            <div className="flex items-center gap-2 font-black uppercase">
              <FileSearch />
              Query plan
            </div>
            {queryInfo.standalone ? (
              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-xs font-black uppercase text-muted-foreground">
                    Standalone query
                  </p>
                  <p className="font-semibold">{queryInfo.standalone}</p>
                </div>
                {queryInfo.expansions?.map((item, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="mr-2 whitespace-normal"
                  >
                    {item}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Rewrite and expansions appear here.
              </p>
            )}
          </div>
          <div className={panel}>
            <h3 className="font-black uppercase">Agent trace</h3>
            <div className="mt-3 space-y-3">
              {trace.map((item) => (
                <div
                  key={item.step}
                  className="border-l-4 border-[#2DD4BF] pl-3"
                >
                  <p className="font-black">
                    {item.step}. {item.action}
                  </p>
                  <p className="text-sm">
                    {item.result} - {item.durationMs}ms
                  </p>
                </div>
              ))}
              {!trace.length && (
                <p className="text-sm text-muted-foreground">
                  Tool actions appear here.
                </p>
              )}
            </div>
          </div>
          <div className={panel}>
            <h3 className="font-black uppercase">
              Retrieved contexts ({contexts.length})
            </h3>
            <div className="mt-3 max-h-[600px] space-y-3 overflow-y-auto">
              {contexts.map((context, index) => (
                <details
                  key={context.chunkId}
                  className="border-[2px] border-border bg-background p-3"
                >
                  <summary className="cursor-pointer font-black">
                    {index + 1}. {context.headline}
                  </summary>
                  <p className="mt-1 text-xs font-bold text-muted-foreground">
                    {context.source}
                  </p>
                  <p className="mt-2 text-sm leading-6">{context.content}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Badge variant="outline">
                      RRF {(context.fusionScore || 0).toFixed(4)}
                    </Badge>
                    {context.rerankScore !== undefined && (
                      <Badge variant="outline">
                        Rank {context.rerankScore}
                      </Badge>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
