import OpenAI from "openai";

import {
  buildMinutesUserPrompt,
  MINUTES_MODEL,
  MINUTES_SYSTEM_PROMPT,
} from "@/features/projects/meeting-minutes/server/prompts";
import type { ActionItem, MeetingMinutes } from "@/features/projects/meeting-minutes/server/types";

type MinutesPayload = Partial<MeetingMinutes> & {
  actionItems?: unknown;
};

export async function extractMeetingMinutes(
  openai: OpenAI,
  transcript: string
) {
  const response = await openai.chat.completions.create({
    model: MINUTES_MODEL,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: MINUTES_SYSTEM_PROMPT },
      { role: "user", content: buildMinutesUserPrompt(transcript) },
    ],
  });
  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Meeting minutes model returned empty response.");
  }

  return sanitizeMinutesPayload(JSON.parse(content) as MinutesPayload);
}

function sanitizeMinutesPayload(payload: MinutesPayload): MeetingMinutes {
  return {
    title: sanitizeText(payload.title, "Untitled meeting"),
    summary: sanitizeText(payload.summary, "No summary available."),
    participants: sanitizeStringArray(payload.participants),
    decisions: sanitizeStringArray(payload.decisions),
    actionItems: sanitizeActionItems(payload.actionItems),
    risks: sanitizeStringArray(payload.risks),
    openQuestions: sanitizeStringArray(payload.openQuestions),
    followUps: sanitizeStringArray(payload.followUps),
  };
}

function sanitizeActionItems(value: unknown): ActionItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const candidate = item as Partial<ActionItem>;
      const task = sanitizeText(candidate.task, "");

      if (!task) {
        return null;
      }

      return {
        task,
        owner: sanitizeText(candidate.owner, "Unknown"),
        deadline: sanitizeText(candidate.deadline, "Not specified"),
      };
    })
    .filter((item): item is ActionItem => Boolean(item));
}

function sanitizeStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function sanitizeText(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}
