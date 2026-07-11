import { prepareAnswer } from '@/features/projects/rag/server/answering';
import type { ChatMessage, RetrievalMode } from '@/features/projects/rag/types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: unknown;
      history?: unknown;
      mode?: unknown;
    };
    if (
      typeof body.message !== 'string' ||
      !body.message.trim() ||
      body.message.length > 4000
    )
      return Response.json(
        { error: 'A message under 4,000 characters is required.' },
        { status: 400 },
      );
    const modes = new Set(['agent', 'hybrid', 'dense', 'sparse']);
    const mode = modes.has(String(body.mode))
      ? (body.mode as RetrievalMode)
      : 'agent';
    const history = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is ChatMessage =>
              item &&
              ['user', 'assistant'].includes(item.role) &&
              typeof item.content === 'string',
          )
          .slice(-10)
      : [];
    const prepared = await prepareAnswer(body.message.trim(), history, mode);
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (event: string, data: unknown) =>
          controller.enqueue(
            encoder.encode(
              `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
            ),
          );
        try {
          send('query', prepared.processed);
          send('trace', prepared.trace);
          send('contexts', prepared.contexts);
          let answer = '';
          if (prepared.completion) {
            for await (const chunk of prepared.completion) {
              const delta = chunk.choices[0]?.delta?.content || '';
              if (delta) {
                answer += delta;
                send('answer', delta);
              }
            }
          } else {
            answer =
              prepared.fallbackAnswer ||
              "I couldn't find enough evidence in the knowledge base to answer this question.";
            send('answer', answer);
          }
          const citations = [...answer.matchAll(/\[(\d+)\]/g)]
            .map(
              (match) =>
                prepared.contexts[Number(match[1]) - 1]?.chunkId,
            )
            .filter((id): id is string => Boolean(id));
          send('complete', { citations: [...new Set(citations)] });
          controller.close();
        } catch (error) {
          send('error', {
            message: error instanceof Error ? error.message : 'Stream failed.',
          });
          controller.close();
        }
      },
    });
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : 'Invalid chat request.',
      },
      { status: 400 },
    );
  }
}
