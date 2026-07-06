import OpenAI, { toFile } from "openai";

import { TRANSCRIPTION_MODEL } from "@/features/projects/meeting-minutes/server/prompts";

// Convert browser File into SDK uploadable file and return plain transcript text.
export async function transcribeMeetingAudio(openai: OpenAI, audioFile: File) {
  const uploadableFile = await toFile(
    Buffer.from(await audioFile.arrayBuffer()),
    audioFile.name,
    {
      type: audioFile.type || undefined,
    }
  );
  const transcription = await openai.audio.transcriptions.create({
    file: uploadableFile,
    model: TRANSCRIPTION_MODEL,
  });

  return transcription.text.trim();
}
