import type { BuildSection } from "@/features/projects/project-registry";

export const meetingMinutesBuildSections: BuildSection[] = [
  {
    title: "Product Goal",
    body:
      "Goal was to make audio-to-minutes workflow legible to hiring managers and engineers. Instead of returning one loose paragraph, system creates transcript, summary, decisions, action items, risks, and follow-ups in explicit sections that feel closer to real internal tooling.",
  },
  {
    title: "Request Flow",
    body:
      "Client uploads meeting audio with multipart form data to route handler. Server validates file size and mime type, sends audio to OpenAI transcription model, then passes transcript into second model call that returns strict JSON for meeting intelligence. Final response also includes markdown assembled on server for immediate export.",
  },
  {
    title: "Why JSON First",
    body:
      "Structured JSON keeps UI rendering simple and makes output auditable. It also leaves clean upgrade path for persistence, analytics, and search later. Markdown export is derived from structured object rather than treated as primary source of truth.",
  },
  {
    title: "MVP Tradeoffs",
    body:
      "This version intentionally avoids database, auth, job queue, and secondary speech vendor. That keeps third portfolio project focused and finishable while still showing strong backend boundaries, file upload handling, prompt orchestration, and useful product output. Main limitation is lack of speaker diarization and persistent history.",
  },
  {
    title: "Scaling Path",
    body:
      "Next production steps would be Supabase storage for meeting history, async job processing for long audio, better speaker labeling, and searchable archives. Current code is organized so those concerns can be added in server modules without rewriting client shell or project registry integration.",
  },
];
