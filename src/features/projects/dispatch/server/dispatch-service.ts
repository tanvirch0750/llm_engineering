import OpenAI from "openai";

import {
  buildDispatchSystemPrompt,
  DISPATCH_MODEL,
  DISPATCH_VOICE,
  DISPATCH_VOICE_MODEL,
  MAX_TOOL_ROUNDS,
} from "@/features/projects/dispatch/server/prompts";
import { dispatchToolDefinitions, executeDispatchToolCall } from "@/features/projects/dispatch/server/tools";
import type {
  DispatchArtifacts,
  DispatchHistoryMessage,
  DispatchRequest,
  DispatchResponse,
} from "@/features/projects/dispatch/server/types";

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY in root .env file.");
  }

  return new OpenAI({ apiKey });
}

function normalizeHistory(history: DispatchHistoryMessage[]) {
  return history
    .filter((message) => message.content.trim())
    .map<OpenAI.Chat.Completions.ChatCompletionMessageParam>((message) => ({
      role: message.role,
      content: message.content,
    }));
}

async function generateVoiceReply(openai: OpenAI, reply: string) {
  const speech = await openai.audio.speech.create({
    model: DISPATCH_VOICE_MODEL,
    voice: DISPATCH_VOICE,
    input: reply,
    response_format: "mp3",
  });
  const buffer = Buffer.from(await speech.arrayBuffer());

  return buffer.toString("base64");
}

export async function runDispatchAssistant(request: DispatchRequest): Promise<DispatchResponse> {
  const openai = getOpenAIClient();
  const conversationId = request.conversationId?.trim() || crypto.randomUUID();
  const replyVoiceEnabled = request.enableVoice ?? true;
  const todayIsoDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: buildDispatchSystemPrompt(todayIsoDate) },
    ...normalizeHistory(request.history),
    { role: "user", content: request.message.trim() },
  ];

  let artifacts: DispatchArtifacts = {};
  const traces: DispatchResponse["traces"] = [];

  for (let round = 0; round < MAX_TOOL_ROUNDS; round += 1) {
    const response = await openai.chat.completions.create({
      model: DISPATCH_MODEL,
      messages,
      tools: dispatchToolDefinitions,
    });

    const assistantMessage = response.choices[0]?.message;

    if (!assistantMessage) {
      throw new Error("Dispatch assistant returned empty response.");
    }

    if (assistantMessage.tool_calls?.length) {
      messages.push(assistantMessage);

      for (const toolCall of assistantMessage.tool_calls) {
        const execution = await executeDispatchToolCall(toolCall, { conversationId });
        traces.push(execution.trace);
        artifacts = { ...artifacts, ...execution.artifacts };
        messages.push(execution.toolMessage);
      }

      continue;
    }

    const reply = assistantMessage.content?.trim() || "Northline has no final response yet.";
    const audioBase64 = replyVoiceEnabled ? await generateVoiceReply(openai, reply) : undefined;

    return {
      conversationId,
      reply,
      traces,
      artifacts,
      audioBase64,
      audioMimeType: audioBase64 ? "audio/mp3" : undefined,
    };
  }

  throw new Error("Dispatch assistant reached tool-call safety limit.");
}
