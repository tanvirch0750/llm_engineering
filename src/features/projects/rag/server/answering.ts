import { ragConfig } from './config';
import { getOpenAI } from './openai';
import { processQuery } from './query-processing';
import { retrieve } from './retrieval';
import type { ChatMessage, RetrievalMode, TraceStep } from '../types';

export async function prepareAnswer(
  message: string,
  history: ChatMessage[],
  mode: RetrievalMode,
) {
  const trace: TraceStep[] = [];
  let started = Date.now();
  const processed = await processQuery(message, history);
  trace.push({
    step: 1,
    action: 'Rewrite and expand',
    result: `${processed.intent}; ${processed.expansions.length} expansions`,
    durationMs: Date.now() - started,
  });
  if (!processed.needsRetrieval)
    return {
      processed,
      contexts: [],
      trace,
      completion: await getOpenAI().chat.completions.create({
        model: ragConfig.chatModel,
        stream: true,
        messages: [...history.slice(-8), { role: 'user', content: message }],
      }),
    };

  started = Date.now();
  const effectiveMode =
    mode === 'agent'
      ? processed.intent === 'exact_lookup'
        ? 'sparse'
        : 'hybrid'
      : mode;
  let contexts = await retrieve(processed, effectiveMode);
  trace.push({
    step: 2,
    action: `${effectiveMode} hierarchical retrieval`,
    result: `${contexts.length} contexts selected`,
    durationMs: Date.now() - started,
  });

  if (!contexts.length) {
    if (!processed.expansions.length)
      processed.expansions = [`${processed.standalone} related details`];
    started = Date.now();
    contexts = await retrieve(processed, 'hybrid');
    trace.push({
      step: 3,
      action: 'Corrective retrieval',
      result: `${contexts.length} contexts selected`,
      durationMs: Date.now() - started,
    });
  }

  if (!contexts.length) {
    return {
      processed,
      contexts,
      trace,
      completion: null,
      fallbackAnswer:
        "I couldn't find enough evidence in the knowledge base to answer this question.",
    };
  }

  const evidence = contexts
    .map((c, index) => `[${index + 1}] ${c.title} (${c.source})\n${c.content}`)
    .join('\n\n');
  const completion = await getOpenAI().chat.completions.create({
    model: ragConfig.chatModel,
    stream: true,
    temperature: 0.2,
    messages: [
      {
        role: 'system',
        content: `Answer only from supplied knowledge-base evidence.

Formatting rules:
- Write clean Markdown with short paragraphs.
- Use a short heading only when it improves a longer answer.
- Use bullet lists for comparisons or multiple facts.
- Bold important names, dates, prices, and conclusions.
- Cite factual claims with evidence numbers such as [1] or [2].
- Never expose UUIDs, chunk IDs, database IDs, or internal implementation details.
- Never cite a number absent from supplied evidence.
- If evidence conflicts, explain the conflict.

EVIDENCE:
${evidence}`,
      },
      ...history.slice(-8),
      { role: 'user', content: message },
    ],
  });
  return { processed, contexts, trace, completion, fallbackAnswer: null };
}

export async function answerOnce(
  message: string,
  mode: RetrievalMode = 'agent',
) {
  const prepared = await prepareAnswer(message, [], mode);
  let answer = '';
  if (prepared.completion) {
    for await (const event of prepared.completion)
      answer += event.choices[0]?.delta?.content || '';
  } else
    answer =
      prepared.fallbackAnswer ||
      "I couldn't find enough evidence in the knowledge base to answer this question.";
  const citations = [...answer.matchAll(/\[(\d+)\]/g)]
    .map((match) => prepared.contexts[Number(match[1]) - 1]?.chunkId)
    .filter((id): id is string => Boolean(id));
  return {
    answer,
    citations: [...new Set(citations)],
    contexts: prepared.contexts,
    trace: prepared.trace,
  };
}
