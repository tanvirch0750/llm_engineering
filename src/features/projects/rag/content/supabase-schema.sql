create extension if not exists vector;
create extension if not exists pgcrypto;

create table if not exists public.rag_ingestion_runs (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'queued' check (status in ('queued','running','completed','failed','cancelled')),
  stage text not null default 'queued', progress integer not null default 0,
  processed_items integer not null default 0, total_items integer not null default 0,
  documents_count integer not null default 0, chunks_count integer not null default 0,
  error text, configuration jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), started_at timestamptz,
  completed_at timestamptz, heartbeat_at timestamptz
);

create table if not exists public.rag_documents (
  id uuid primary key default gen_random_uuid(),
  ingestion_run_id uuid not null references public.rag_ingestion_runs(id) on delete cascade,
  source text not null, category text not null, title text not null, content text not null,
  summary text not null, checksum text not null, embedding vector(1536) not null,
  search_vector tsvector generated always as
    (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(summary,'') || ' ' || coalesce(content,''))) stored,
  metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
  unique (ingestion_run_id, source)
);

create table if not exists public.rag_chunks (
  id uuid primary key default gen_random_uuid(), document_id uuid not null references public.rag_documents(id) on delete cascade,
  ingestion_run_id uuid not null references public.rag_ingestion_runs(id) on delete cascade,
  chunk_index integer not null, headline text not null, summary text not null,
  content text not null, contextualized_content text not null, token_count integer not null,
  embedding vector(1536) not null,
  search_vector tsvector generated always as
    (to_tsvector('english', coalesce(headline,'') || ' ' || coalesce(summary,'') || ' ' || coalesce(content,''))) stored,
  metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
  unique (document_id, chunk_index)
);

create table if not exists public.rag_category_summaries (
  id uuid primary key default gen_random_uuid(), ingestion_run_id uuid not null references public.rag_ingestion_runs(id) on delete cascade,
  category text not null, summary text not null, document_count integer not null,
  embedding vector(1536) not null,
  search_vector tsvector generated always as (to_tsvector('english', coalesce(category,'') || ' ' || coalesce(summary,''))) stored,
  created_at timestamptz not null default now(), unique (ingestion_run_id, category)
);

create table if not exists public.rag_index_state (
  id boolean primary key default true check (id),
  active_ingestion_run_id uuid references public.rag_ingestion_runs(id), activated_at timestamptz
);
insert into public.rag_index_state (id) values (true) on conflict do nothing;

create table if not exists public.rag_jobs (
  id uuid primary key default gen_random_uuid(), type text not null check (type in ('ingestion','evaluation')),
  status text not null default 'queued' check (status in ('queued','running','completed','failed','cancelled')),
  payload jsonb not null default '{}'::jsonb, progress integer not null default 0, stage text not null default 'queued',
  processed_items integer not null default 0, total_items integer not null default 0,
  result jsonb, error text, attempts integer not null default 0, locked_by text, locked_at timestamptz,
  heartbeat_at timestamptz, created_at timestamptz not null default now(), started_at timestamptz, completed_at timestamptz
);

create table if not exists public.rag_evaluation_runs (
  id uuid primary key default gen_random_uuid(), job_id uuid references public.rag_jobs(id),
  status text not null default 'queued', pipeline_config jsonb not null default '{}'::jsonb,
  model_config jsonb not null default '{}'::jsonb, progress integer not null default 0,
  total_cases integer not null default 0, completed_cases integer not null default 0,
  aggregate_metrics jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
  started_at timestamptz, completed_at timestamptz
);

create table if not exists public.rag_evaluation_results (
  id uuid primary key default gen_random_uuid(), evaluation_run_id uuid not null references public.rag_evaluation_runs(id) on delete cascade,
  case_index integer not null, category text not null, question text not null, required_keywords jsonb not null,
  reference_answer text not null, generated_answer text, retrieved_contexts jsonb not null default '[]'::jsonb,
  citations jsonb not null default '[]'::jsonb, agent_trace jsonb not null default '[]'::jsonb,
  metrics jsonb not null default '{}'::jsonb, judge_feedback jsonb not null default '{}'::jsonb,
  timings jsonb not null default '{}'::jsonb, error text, created_at timestamptz not null default now(),
  unique (evaluation_run_id, case_index)
);

create index if not exists rag_documents_embedding_hnsw on public.rag_documents using hnsw (embedding vector_cosine_ops);
create index if not exists rag_chunks_embedding_hnsw on public.rag_chunks using hnsw (embedding vector_cosine_ops);
create index if not exists rag_categories_embedding_hnsw on public.rag_category_summaries using hnsw (embedding vector_cosine_ops);
create index if not exists rag_documents_search_gin on public.rag_documents using gin (search_vector);
create index if not exists rag_chunks_search_gin on public.rag_chunks using gin (search_vector);
create index if not exists rag_categories_search_gin on public.rag_category_summaries using gin (search_vector);
create index if not exists rag_chunks_run_idx on public.rag_chunks (ingestion_run_id, document_id);
create index if not exists rag_jobs_claim_idx on public.rag_jobs (status, created_at);
create index if not exists rag_evaluation_results_run_idx on public.rag_evaluation_results (evaluation_run_id, case_index);
