# LLM Projects Portfolio

Multi-project AI portfolio built with Next.js.

This repository showcases three end-to-end LLM applications inside one shared product shell. Each project has its own route, isolated feature code, and dedicated build-story page so both non-technical viewers and engineers can understand what it does and how it works.

## Why This Repo Exists

Most AI demos show one prompt and one output.

This portfolio is different:

- each project demonstrates complete product workflow
- each demo focuses on real user task, not only model output
- server-side orchestration, validation, and UX are visible in code
- architecture scales as more projects are added

## Three Projects

### 1. AI Brochure Generator

Turns public company website content into polished brochure markdown.

**What user does**

- enters company name
- enters public website URL

**What system does**

1. validates input
2. scrapes landing page and available links
3. uses smaller model to select most relevant company pages
4. scrapes selected pages
5. uses second model to write brochure
6. streams markdown response into UI live

**What user gets**

- generated brochure in markdown
- progressive streaming preview while model responds

**What this project demonstrates**

- web scraping and content cleaning
- multi-step prompt orchestration
- model routing by task type
- streamed AI response with `ReadableStream`
- server-only secret handling

**Project routes**

- Demo: `/projects/brochure-generator`
- Build page: `/projects/brochure-generator/how-it-was-built`
- API: `/api/projects/brochure-generator`

---

### 2. AI Meeting Minutes Generator

Turns uploaded meeting audio into transcript, summary, decisions, risks, and action items.

**What user does**

- uploads recorded meeting audio file

**What system does**

1. validates audio type and file size
2. sends audio to OpenAI transcription model
3. sends transcript into second extraction step
4. returns structured meeting intelligence in strict JSON
5. builds exportable markdown on server
6. renders minutes, action items, and transcript in separate UI panels

**What user gets**

- full transcript
- structured meeting minutes
- action item review
- copyable and downloadable markdown

**What this project demonstrates**

- file upload handling in Next.js route handlers
- audio transcription workflow
- JSON-first LLM extraction design
- clean transformation from structured data to markdown
- product-oriented review UI instead of raw response dump

**Project routes**

- Demo: `/projects/meeting-minutes-ai`
- Build page: `/projects/meeting-minutes-ai/how-it-was-built`
- API: `/api/projects/meeting-minutes-ai`

---

### 3. Northline Home Services Dispatch Assistant

AI operations copilot for home-services scheduling, support, and voice replies.

**What user does**

- chats with dispatch assistant in browser
- can ask to book, reschedule, cancel, or support customer jobs

**What system does**

1. validates conversation payload
2. sends conversation and tool definitions to OpenAI
3. executes requested tools on server
4. reads and writes operational data in Supabase
5. loops until assistant finishes final response
6. optionally generates spoken voice reply
7. shows tool trace, latest artifacts, bookings, and tickets in UI

**What user gets**

- final assistant response
- visible tool execution trace
- latest customer, booking, service, availability, policy, or ticket artifacts
- optional generated audio reply

**What this project demonstrates**

- LLM tool calling loop
- safe server-owned write operations
- Supabase integration for live business data
- operational dashboard patterns
- multimodal reply with text + voice
- reviewer-friendly traceable AI UX

**Project routes**

- Demo: `/projects/home-services-dispatch`
- Build page: `/projects/home-services-dispatch/how-it-was-built`
- API POST: `/api/projects/home-services-dispatch`
- API GET: `/api/projects/home-services-dispatch`

## At-a-Glance Comparison

| Project | Input | AI Workflow | Output |
| --- | --- | --- | --- |
| AI Brochure Generator | Company name + website URL | Scrape -> select links -> generate brochure -> stream | Markdown brochure |
| AI Meeting Minutes Generator | Meeting audio file | Transcribe -> extract structured minutes -> build markdown | Transcript + minutes + action items |
| Dispatch Assistant | Natural-language chat request | Tool calling -> Supabase reads/writes -> final reply -> optional TTS | Reply + trace + ops data + voice |

## Architecture Overview

This repo is one Next.js app, but each project is isolated enough to stay understandable.

### Main layers

- `src/app/`
  Application routes, API handlers, and dynamic project pages.
- `src/components/`
  Shared UI used across portfolio shell.
- `src/content/projects.ts`
  Central metadata registry for homepage cards and project routes.
- `src/features/projects/project-registry.ts`
  Connects each slug to its overview component, live demo component, and build-page content.
- `src/features/projects/brochure/`
  Brochure Generator feature code.
- `src/features/projects/meeting-minutes/`
  Meeting Minutes feature code.
- `src/features/projects/dispatch/`
  Dispatch Assistant feature code.

### Project structure pattern

Each project follows same general shape:

- `components/` for project UI
- `server/` for orchestration, prompts, validation, and model calls
- `content/` for build-story content and project-specific docs/assets

That pattern keeps portfolio additive. New projects can be plugged in without mixing all logic into shared route files.

## Key Files

### Portfolio platform

- `src/content/projects.ts`
  Project metadata for cards and dynamic routes.
- `src/features/projects/project-registry.ts`
  Maps project slug to React components and build sections.
- `src/app/page.tsx`
  Homepage entry.
- `src/app/projects/page.tsx`
  All-project showcase grid.
- `src/app/projects/[slug]/page.tsx`
  Dynamic project page.
- `src/app/projects/[slug]/how-it-was-built/page.tsx`
  Per-project build-story page.

### Brochure Generator

- `src/app/api/projects/brochure-generator/route.ts`
- `src/features/projects/brochure/components/brochure-generator.tsx`
- `src/features/projects/brochure/server/brochure-service.ts`
- `src/features/projects/brochure/server/scraper.ts`

### Meeting Minutes Generator

- `src/app/api/projects/meeting-minutes-ai/route.ts`
- `src/features/projects/meeting-minutes/components/meeting-minutes-studio.tsx`
- `src/features/projects/meeting-minutes/server/meeting-minutes-service.ts`
- `src/features/projects/meeting-minutes/server/transcript.ts`
- `src/features/projects/meeting-minutes/server/extract.ts`

### Dispatch Assistant

- `src/app/api/projects/home-services-dispatch/route.ts`
- `src/features/projects/dispatch/components/dispatch-assistant.tsx`
- `src/features/projects/dispatch/server/dispatch-service.ts`
- `src/features/projects/dispatch/server/tools.ts`
- `src/features/projects/dispatch/server/supabase.ts`

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- OpenAI SDK
- Supabase
- Cheerio
- React Markdown

## Local Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Create root `.env`

```env
OPENAI_API_KEY=your_openai_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
DATABASE_URL=your_postgres_connection_string
```

### 3. Set up database for dispatch project

Required only for `Northline Home Services Dispatch Assistant`.

```bash
pnpm db:setup
```

Useful checks:

```bash
pnpm db:check
pnpm db:tables
pnpm db:counts
```

### 4. Start development server

```bash
pnpm dev
```

Open `http://localhost:3000`

## Environment Notes

- `AI Brochure Generator` needs `OPENAI_API_KEY`
- `AI Meeting Minutes Generator` needs `OPENAI_API_KEY`
- `Northline Home Services Dispatch Assistant` needs:
  - `OPENAI_API_KEY`
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - seeded database from `pnpm db:setup`
- `DATABASE_URL` is used by local SQL setup scripts in `package.json`

## How To Explore

### Portfolio pages

- Home: `/`
- All projects: `/projects`

### Project demos

- `/projects/brochure-generator`
- `/projects/meeting-minutes-ai`
- `/projects/home-services-dispatch`

### Build-story pages

- `/projects/brochure-generator/how-it-was-built`
- `/projects/meeting-minutes-ai/how-it-was-built`
- `/projects/home-services-dispatch/how-it-was-built`

## Scalability Pattern

To add another project later:

1. add metadata in `src/content/projects.ts`
2. add feature folder under `src/features/projects/`
3. register overview, demo, and build sections in `src/features/projects/project-registry.ts`
4. let shared dynamic routes render it automatically

This keeps repo organized as portfolio grows from three demos to many.
