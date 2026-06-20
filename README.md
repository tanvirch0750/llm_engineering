# LLM Projects Portfolio

Portfolio site for small-to-medium LLM applications built as live, interactive showcases.

This repository is not a single demo. It is a structured Next.js application designed to host multiple LLM projects in one place, with consistent UI, isolated project code, and dedicated implementation writeups.

## What This Project Is

This app works as a portfolio platform for LLM products and experiments.

Each project in portfolio includes:

- homepage card
- dedicated project page
- dedicated architecture/build page
- isolated feature folder for project-specific code

Goal is to make each showcase easy to understand for users, and easy to review for engineers.

## Current Live Project

### AI Brochure Generator

`AI Brochure Generator` takes company name and public website URL, then builds markdown brochure in browser.

System does not rely on static sample output. It runs full workflow live:

1. user submits company name and website
2. server scrapes landing page and outbound links
3. smaller model selects most relevant company pages
4. server scrapes selected pages
5. brochure model generates final markdown brochure
6. response streams into UI as content is generated

This creates practical end-to-end demo of scraping, prompt orchestration, model routing, and streamed AI output.

## How Brochure Generator Works

### Request Flow

```text
User Form
  -> POST /api/projects/brochure-generator
  -> input validation
  -> scrape landing page + links
  -> OpenAI link-selection pass
  -> scrape selected pages
  -> OpenAI brochure-generation pass
  -> stream markdown response
  -> render live preview in client
```

### Runtime Responsibilities

Client side:

- captures form input
- starts request
- supports cancellation
- reads streamed response
- renders markdown preview progressively

Server side:

- validates request payload
- fetches website content
- normalizes and filters links
- assembles prompt context
- calls OpenAI models
- streams generated brochure back to browser

### Model Strategy

Brochure Generator uses two-step model orchestration instead of one large call.

- `gpt-5-nano` handles structured link selection
- `gpt-4.1-mini` handles final brochure generation

This split keeps cheaper classification work separate from richer content generation, reduces irrelevant context, and keeps output more controlled.

### Streaming Design

Response is streamed from route handler using `ReadableStream`.

Benefits:

- faster perceived performance
- immediate user feedback
- browser updates while generation is in progress
- OpenAI key stays on server

## Architecture

Repository is organized to support multiple independent LLM projects without coupling everything into route files.

### Design Principles

- registry-driven project discovery
- shared portfolio shell and reusable UI
- feature-isolated project implementation
- server-only secrets and model calls
- streaming-first UX where useful

### Main Layers

- `src/app/`: application routes, dynamic project pages, API routes
- `src/components/`: shared UI used across portfolio
- `src/content/`: project registry and static metadata
- `src/features/projects/`: isolated project implementations

## Folder Structure

```text
src/
  app/
    api/
      projects/
        brochure-generator/
          route.ts
    projects/
      [slug]/
        page.tsx
        how-it-was-built/
          page.tsx
    globals.css
    layout.tsx
    page.tsx
  components/
    portfolio-hero.tsx
    project-card.tsx
    project-shell.tsx
    ui/
  content/
    projects.ts
  features/
    projects/
      brochure/
        components/
          brochure-generator.tsx
          project-overview.tsx
        content/
          how-it-was-built.ts
        server/
          brochure-service.ts
          prompts.ts
          scraper.ts
          types.ts
```

## Key Files

### Portfolio Platform

- `src/content/projects.ts`
  Project registry for homepage cards and dynamic routes.

- `src/app/page.tsx`
  Portfolio homepage with heading and project grid.

- `src/app/projects/[slug]/page.tsx`
  Dynamic project page entry point.

- `src/app/projects/[slug]/how-it-was-built/page.tsx`
  Architecture/build page for each project.

### Brochure Generator

- `src/app/api/projects/brochure-generator/route.ts`
  Streaming API endpoint for brochure generation.

- `src/features/projects/brochure/components/brochure-generator.tsx`
  Client-side form, request lifecycle, cancellation, and streamed markdown rendering.

- `src/features/projects/brochure/server/brochure-service.ts`
  Main orchestration layer for scraping, link selection, and brochure generation.

- `src/features/projects/brochure/server/scraper.ts`
  HTML fetching, text extraction, link normalization, and deduplication.

- `src/features/projects/brochure/server/prompts.ts`
  Prompt definitions and model constants.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- shadcn/ui
- Tailwind CSS v4
- OpenAI SDK
- Cheerio
- React Markdown

## Local Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Add environment variable

Create root `.env` file:

```env
OPENAI_API_KEY=your_key_here
```

### 3. Run development server

```bash
pnpm dev
```

Open `http://localhost:3000`

## Usage

### Portfolio homepage

Visit homepage to see available LLM projects in grid layout.

### Brochure Generator page

Open `/projects/brochure-generator` and:

1. enter company name
2. enter public website URL
3. click `Generate brochure`
4. watch markdown brochure stream into preview panel

### Build page

Open `/projects/brochure-generator/how-it-was-built` to review architecture, system boundaries, and implementation decisions.

## Scalability Strategy

As more projects are added, each one can follow same pattern:

1. add metadata to `src/content/projects.ts`
2. add isolated feature folder under `src/features/projects/`
3. plug project UI into dynamic route
4. add dedicated build-story content

This keeps portfolio additive and maintainable instead of turning into one large mixed codebase.

## Notes

- current live project depends on public website structure and quality
- scraping intentionally prioritizes readable prompt context over raw HTML fidelity
- OpenAI calls happen server-side only
- streamed output improves perceived latency for longer generations
