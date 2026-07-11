import { Badge } from '@/components/ui/badge';

export function RagOverview() {
  return (
    <section className="border-[4px] border-border bg-[#FFF7D6] p-6 shadow-[6px_6px_0_0_#111]">
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge>HNSW Dense</Badge>
        <Badge>Sparse FTS</Badge>
        <Badge>Hierarchical RAG</Badge>
        <Badge>Agentic Routing</Badge>
      </div>
      <h2 className="text-3xl font-black uppercase">
        Inspectable retrieval, not a black box
      </h2>
      <p className="mt-3 max-w-4xl text-lg font-semibold leading-8">
        Rebuilds a Markdown knowledge base into PostgreSQL, combines rewritten
        and expanded queries across category, document, and chunk levels, then
        streams cited answers beside retrieval scores and agent actions.
      </p>
    </section>
  );
}
