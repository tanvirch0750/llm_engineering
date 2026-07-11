// Central registry for homepage cards and dynamic project routes.
export type ProjectEntry = {
  slug: string;
  sourceFolder: string;
  title: string;
  shortDescription: string;
  pageDescription: string;
  status: string;
  stack: string[];
};

// Project registry drives homepage cards and dynamic project pages.
export const projects: ProjectEntry[] = [
  {
    slug: 'brochure-generator',
    sourceFolder: 'python-brochure-project',
    title: 'AI Brochure Generator',
    shortDescription:
      'Scrapes company pages, selects relevant links with an LLM, and streams a polished brochure in markdown.',
    pageDescription:
      'Live company-research and brochure-generation system that combines scraping, link selection, and streamed markdown output in one focused workflow.',
    status: 'Live Project',
    stack: ['Open ai', 'streaming', 'cheerio', 'next.js'],
  },
  {
    slug: 'meeting-minutes-ai',
    sourceFolder: 'meeting-minutes-project',
    title: 'AI Meeting Minutes Generator',
    shortDescription:
      'Uploads meeting audio, transcribes it with OpenAI, and turns transcript into structured minutes, decisions, and action items.',
    pageDescription:
      'Audio-to-minutes workflow built for short-to-medium meetings. System accepts recorded audio, generates transcript on server, extracts structured meeting intelligence, and returns polished markdown minutes for review and export.',
    status: 'Live Project',
    stack: ['OpenAI audio', 'file upload', 'structured JSON', 'Next.js'],
  },
  {
    slug: 'home-services-dispatch',
    sourceFolder: 'dispatch-assistant-project',
    title: 'Northline Home Services Dispatch Assistant',
    shortDescription:
      'AI operations copilot that uses tool calling, Supabase writes, and voice replies to book, reschedule, and support home-service jobs.',
    pageDescription:
      'Live dispatch workflow for a single-city home services business. Assistant can look up customers and services, query availability, create bookings, reschedule jobs, create urgent tickets, and speak final replies.',
    status: 'Live Project',
    stack: ['OpenAI tools', 'Supabase', 'TypeScript', 'Voice AI'],
  },
  {
    slug: 'agentic-rag',
    sourceFolder: 'agentic-rag-project',
    title: 'Agentic RAG Knowledge Assistant',
    shortDescription:
      'Hierarchical hybrid retrieval with query rewriting, expansion, pgvector, sparse search, agent routing, citations, and persisted evaluation.',
    pageDescription:
      'Complete TypeScript RAG system that atomically ingests Markdown into PostgreSQL, searches category, document, and chunk hierarchies, and exposes every retrieval and evaluation decision.',
    status: 'Live Project',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'pgvector', 'Agentic RAG'],
  },
];

// Shared helper keeps route lookups in one place.
export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getProjectSlugs() {
  return projects.map((project) => ({ slug: project.slug }));
}
