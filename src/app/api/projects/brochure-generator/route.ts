import type { NextRequest } from 'next/server';

import { streamBrochure } from '@/features/projects/brochure/server/brochure-service';

// Node runtime keeps third-party SDKs and scraping libraries straightforward.
export const runtime = 'nodejs';

// Small validator keeps route errors predictable before streaming starts.
function validateInput(companyName: unknown, url: unknown) {
  if (typeof companyName !== 'string' || !companyName.trim()) {
    throw new Error('Company name is required.');
  }

  if (typeof url !== 'string' || !url.trim()) {
    throw new Error('Website URL is required.');
  }

  try {
    const parsedUrl = new URL(url);

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error('Website URL must start with http or https.');
    }
  } catch {
    throw new Error('Website URL is invalid.');
  }
}

// Route handler streams plain markdown chunks directly to browser.
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      companyName?: unknown;
      url?: unknown;
    };

    validateInput(body.companyName, body.url);

    const companyName = body.companyName as string;
    const url = body.url as string;

    const encoder = new TextEncoder();
    const completion = await streamBrochure({
      companyName: companyName.trim(),
      url: url.trim(),
    });

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of completion) {
            const content = chunk.choices[0]?.delta?.content;

            if (content) {
              controller.enqueue(encoder.encode(content));
            }
          }

          controller.close();
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Streaming failed.';
          controller.error(new Error(message));
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid request.';

    return Response.json({ error: message }, { status: 400 });
  }
}
