// Structured content keeps build-story page readable and easy to extend.
export const brochureBuildSections = [
  {
    title: "Project Architecture",
    body: "Project uses registry-driven routing and feature-isolated code organization. Homepage cards come from `src/content/projects.ts`, route resolution lives in `src/app/projects/[slug]`, and all brochure-specific behavior stays inside `src/features/projects/brochure/`. That separation keeps app-level navigation, reusable UI, and project-specific logic decoupled as portfolio grows.",
  },
  {
    title: "Execution Flow",
    body: "Request lifecycle is intentionally linear and observable. User submits company name and website in client form. Route handler validates input, server scraper fetches landing-page content and outbound links, link-selection model filters highest-value company pages, scraper pulls those pages, brochure model generates markdown, and route streams result back to browser chunk-by-chunk.",
  },
  {
    title: "Server and Client Boundaries",
    body: "Browser owns interaction, not intelligence. Client component manages form state, request lifecycle, cancellation, and incremental rendering. Server owns scraping, URL normalization, prompt construction, model calls, and secret access. This keeps `OPENAI_API_KEY` off client, reduces bundle weight, and makes data-fetching behavior deterministic.",
  },
  {
    title: "Scraping and Context Preparation",
    body: "Scraping layer is optimized for prompt quality rather than raw HTML capture. It removes noisy tags, extracts readable body text, normalizes whitespace, resolves relative links to absolute URLs, deduplicates anchors, and truncates oversized content before prompt assembly. Goal is stable, compact context that improves model signal-to-noise ratio.",
  },
  {
    title: "Prompt Orchestration Strategy",
    body: "Pipeline uses two-model orchestration instead of one large prompt. First pass uses smaller model for structured link classification because task is cheap and bounded. Second pass uses stronger model for brochure generation once relevant context is assembled. Splitting responsibilities lowers cost, reduces irrelevant context, and produces more controlled outputs.",
  },
  {
    title: "Streaming Response Design",
    body: "Generation endpoint uses Next.js route handler with `ReadableStream` so response starts as soon as model emits tokens. Client reads stream with `ReadableStreamDefaultReader`, decodes chunks, and appends markdown progressively. This improves perceived performance, exposes model progress immediately, and avoids blocking UI behind full response completion.",
  },
  {
    title: "Resilience and Validation",
    body: "Failure handling starts before model call. Request body is validated, URLs must be absolute HTTP(S), relevant-link count is capped, empty model responses throw explicit errors, and UI surfaces failure state separately from streamed output. That keeps bad input, malformed responses, and long-running requests from degrading entire page experience.",
  },
  {
    title: "Scalability Path",
    body: "Current structure is designed for multiple independent LLM demos. Each new project can add its own `components`, `server`, and `content` folders while reusing shared shell and registry patterns. That keeps future work additive instead of tangled, which matters when portfolio expands from one showcase into many different interaction models.",
  },
];
