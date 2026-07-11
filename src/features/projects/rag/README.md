# Agentic RAG

Next.js and TypeScript RAG pipeline backed by PostgreSQL, pgvector HNSW, and PostgreSQL full-text search.

## Setup

Required environment variables:

```env
DATABASE_URL=postgresql://...
OPENAI_API_KEY=...
```

Optional model settings:

```env
RAG_EMBEDDING_MODEL=text-embedding-3-large
RAG_EMBEDDING_DIMENSIONS=1536
RAG_UTILITY_MODEL=gpt-4.1-nano
RAG_CHAT_MODEL=gpt-4.1-mini
RAG_KNOWLEDGE_BASE_PATH=/absolute/path/to/knowledge-base
```

Apply schema and start web and worker processes:

```bash
pnpm rag:db:schema
pnpm dev
pnpm rag:worker
```

Worker must remain active for ingestion and evaluation jobs. Chat runs in Next.js Route Handler.

## Retrieval

Pipeline retains original question, creates history-aware standalone rewrite, conditionally produces up to three expansions, retrieves likely documents, searches chunks with dense and sparse methods, adds global fallback, applies weighted Reciprocal Rank Fusion, and reranks final contexts. Agent mode sends exact lookups to sparse search and other corpus questions to hybrid search. Empty retrieval triggers one bounded corrective pass.

PostgreSQL `ts_rank_cd` provides sparse full-text ranking. It is not exact BM25.
OpenAI large embeddings are shortened to 1,536 dimensions because pgvector HNSW `vector` indexes support at most 2,000 dimensions.

## Ingestion Safety

Each rebuild creates separate ingestion run. Existing active run remains searchable until new documents, chunks, category summaries, and embeddings complete. Transaction then updates `rag_index_state`. Failed run never replaces working index.

## Evaluation

Evaluation worker loads 150 cases from `demo-rag/evaluation/tests.jsonl`, persists every result, and reports MRR, nDCG, keyword coverage, answer judge scores, citation validity, and latency. Keyword-based relevance remains proxy ground truth inherited from demo dataset.
