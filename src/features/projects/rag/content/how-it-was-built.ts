export const ragBuildSections = [
  {
    title: 'Atomic Ingestion',
    body: 'Worker builds each corpus version under a new ingestion run. Active index pointer changes only after document, chunk, category, and embedding validation, so failed rebuilds cannot destroy last usable index.',
  },
  {
    title: 'Three-Level Hierarchy',
    body: 'Category summaries narrow broad questions, document summaries identify likely sources, and detailed chunk search supplies evidence. Small global fallback prevents hierarchy filters from sacrificing recall.',
  },
  {
    title: 'Hybrid Retrieval',
    body: 'pgvector HNSW handles semantic similarity while PostgreSQL GIN full-text search handles exact terms. Weighted Reciprocal Rank Fusion combines ranks from original, rewritten, and expanded queries without pretending scores share one scale.',
  },
  {
    title: 'Agentic Control',
    body: 'Intent classification routes exact lookups toward sparse search and semantic or multi-source questions toward hybrid retrieval. Corrective retrieval is bounded to one retry, avoiding uncontrolled tool loops.',
  },
  {
    title: 'Grounding',
    body: 'Answer model receives stable chunk IDs and source paths. Server validates emitted citation IDs against supplied contexts, while UI exposes evidence, ranking signals, query transformations, and trace steps.',
  },
  {
    title: 'Durable Evaluation',
    body: 'PostgreSQL-backed jobs execute 150 retrieval and answer cases outside request lifecycle. Results persist per case with retrieval metrics, model judge scores, latency, contexts, and historical run configuration.',
  },
];
