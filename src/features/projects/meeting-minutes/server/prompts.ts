import type { MeetingMinutes } from "@/features/projects/meeting-minutes/server/types";

export const TRANSCRIPTION_MODEL = "gpt-4o-mini-transcribe";
export const MINUTES_MODEL = "gpt-4.1-mini";

export const MINUTES_SYSTEM_PROMPT = [
  "You convert meeting transcripts into accurate, structured meeting minutes.",
  "Use only facts grounded in transcript.",
  "Do not invent names, deadlines, or commitments.",
  "If owner is unclear, use 'Unknown'.",
  "If deadline is unclear, use 'Not specified'.",
  "Keep summary concise and useful for manager review.",
  "Return valid JSON matching requested shape.",
].join(" ");

export function buildMinutesUserPrompt(transcript: string) {
  return [
    "Analyze transcript and return JSON with this shape:",
    '{"title":"string","summary":"string","participants":["string"],"decisions":["string"],"actionItems":[{"task":"string","owner":"string","deadline":"string"}],"risks":["string"],"openQuestions":["string"],"followUps":["string"]}',
    "Use empty arrays when information is missing.",
    "Title should be short and descriptive.",
    "Participants should include only people clearly mentioned or inferable from transcript speaker references.",
    "Transcript:",
    transcript,
  ].join("\n\n");
}

export function buildMinutesMarkdown(minutes: MeetingMinutes) {
  const lines = [
    `# ${minutes.title}`,
    "",
    "## Summary",
    "",
    minutes.summary,
    "",
    "## Participants",
    "",
    ...toBulletList(minutes.participants),
    "",
    "## Decisions",
    "",
    ...toBulletList(minutes.decisions),
    "",
    "## Action Items",
    "",
    ...toActionItemList(minutes.actionItems),
    "",
    "## Risks",
    "",
    ...toBulletList(minutes.risks),
    "",
    "## Open Questions",
    "",
    ...toBulletList(minutes.openQuestions),
    "",
    "## Follow-Ups",
    "",
    ...toBulletList(minutes.followUps),
  ];

  return lines.join("\n").trim();
}

function toBulletList(items: string[]) {
  return items.length ? items.map((item) => `- ${item}`) : ["- None recorded"];
}

function toActionItemList(items: MeetingMinutes["actionItems"]) {
  return items.length
    ? items.map(
        (item) =>
          `- ${item.task} | Owner: ${item.owner} | Deadline: ${item.deadline}`
      )
    : ["- None recorded"];
}
