import OpenAI from "openai";

import { buildMinutesMarkdown } from "@/features/projects/meeting-minutes/server/prompts";
import { extractMeetingMinutes } from "@/features/projects/meeting-minutes/server/extract";
import { transcribeMeetingAudio } from "@/features/projects/meeting-minutes/server/transcript";
import {
  ALLOWED_AUDIO_MIME_TYPES,
  MAX_AUDIO_FILE_SIZE,
  type MeetingMinutesResponse,
} from "@/features/projects/meeting-minutes/server/types";

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY in root .env file.");
  }

  return new OpenAI({ apiKey });
}

export function validateMeetingAudioFile(file: File) {
  if (!file.size) {
    throw new Error("Audio file is empty.");
  }

  if (file.size > MAX_AUDIO_FILE_SIZE) {
    throw new Error("Audio file must be 20 MB or smaller for this MVP demo.");
  }

  if (!ALLOWED_AUDIO_MIME_TYPES.includes(file.type as (typeof ALLOWED_AUDIO_MIME_TYPES)[number])) {
    throw new Error("Unsupported audio type. Use mp3, mp4, wav, webm, or m4a.");
  }
}

export async function generateMeetingMinutes(
  audioFile: File
): Promise<MeetingMinutesResponse> {
  validateMeetingAudioFile(audioFile);

  const openai = getOpenAIClient();
  const transcript = await transcribeMeetingAudio(openai, audioFile);

  if (!transcript) {
    throw new Error("Transcription completed but returned no text.");
  }

  const minutes = await extractMeetingMinutes(openai, transcript);
  const markdown = buildMinutesMarkdown(minutes);

  return {
    fileName: audioFile.name,
    transcript,
    minutes,
    markdown,
  };
}
