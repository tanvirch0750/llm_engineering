import { ragConfig } from './config';
import { getOpenAI, parseJson } from './openai';
import type { ChatMessage } from '../types';

export type ProcessedQuery = {
  original: string;
  standalone: string;
  expansions: string[];
  intent:
    | 'exact_lookup'
    | 'semantic_fact'
    | 'comparison'
    | 'aggregation'
    | 'temporal'
    | 'multi_document'
    | 'broad_summary'
    | 'conversational';
  needsHierarchy: boolean;
  needsRetrieval: boolean;
};

export async function processQuery(
  message: string,
  history: ChatMessage[],
): Promise<ProcessedQuery> {
  const response = await getOpenAI().chat.completions.create({
    model: ragConfig.utilityModel,
    temperature: 0,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `Rewrite question as standalone corpus search query. Classify intent. Generate at most 3 focused search expansions only for comparisons, aggregation, broad or multi-document questions. Return JSON: {standalone,expansions,intent,needsHierarchy,needsRetrieval}. Preserve exact names, dates, prices, IDs. Greetings need no retrieval.`,
      },
      {
        role: 'user',
        content: JSON.stringify({ history: history.slice(-6), message }),
      },
    ],
  });
  const parsed = parseJson<Omit<ProcessedQuery, 'original'>>(
    response.choices[0].message.content || '{}',
  );
  const allowed = new Set([
    'exact_lookup',
    'semantic_fact',
    'comparison',
    'aggregation',
    'temporal',
    'multi_document',
    'broad_summary',
    'conversational',
  ]);
  return {
    original: message,
    standalone: parsed.standalone || message,
    expansions: Array.isArray(parsed.expansions)
      ? parsed.expansions.filter((item) => typeof item === 'string').slice(0, 3)
      : [],
    intent: allowed.has(parsed.intent) ? parsed.intent : 'semantic_fact',
    needsHierarchy: Boolean(parsed.needsHierarchy),
    needsRetrieval: parsed.needsRetrieval !== false,
  };
}
