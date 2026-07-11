import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

export const ragConfig = {
  embeddingModel: process.env.RAG_EMBEDDING_MODEL || 'text-embedding-3-large',
  embeddingDimensions: Number(process.env.RAG_EMBEDDING_DIMENSIONS || 1536),
  utilityModel: process.env.RAG_UTILITY_MODEL || 'gpt-4.1-nano',
  chatModel: process.env.RAG_CHAT_MODEL || 'gpt-4.1-mini',
  knowledgeBasePath:
    process.env.RAG_KNOWLEDGE_BASE_PATH || `${process.cwd()}/knowledge-base`,
  denseLimit: 20,
  sparseLimit: 20,
  finalContextLimit: 8,
  rrfK: 60,
} as const;

export function requireRagEnvironment() {
  if (!process.env.DATABASE_URL)
    throw new Error('DATABASE_URL is not configured.');
  if (!process.env.OPENAI_API_KEY)
    throw new Error('OPENAI_API_KEY is not configured.');
}
