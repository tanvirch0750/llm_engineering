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
    slug: "brochure-generator",
    sourceFolder: "python-brochure-project",
    title: "AI Brochure Generator",
    shortDescription:
      "Scrapes company pages, selects relevant links with an LLM, and streams a polished brochure in markdown.",
    pageDescription:
      "Live company-research and brochure-generation system that combines scraping, link selection, and streamed markdown output in one focused workflow.",
    status: "Live Project",
    stack: ["Next.js", "OpenAI", "Cheerio", "Streaming", "Markdown"],
  },
];

// Shared helper keeps route lookups in one place.
export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}
