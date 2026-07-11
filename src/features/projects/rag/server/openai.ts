import OpenAI from 'openai';
let client: OpenAI | undefined;

export function getOpenAI() {
  if (!process.env.OPENAI_API_KEY)
    throw new Error('OPENAI_API_KEY is not configured.');
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

export function parseJson<T>(value: string): T {
  const cleaned = value.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  return JSON.parse(cleaned) as T;
}
