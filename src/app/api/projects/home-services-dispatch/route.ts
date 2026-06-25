import type { NextRequest } from "next/server";

import { runDispatchAssistant } from "@/features/projects/dispatch/server/dispatch-service";
import { listRecentBookings, listRecentTickets } from "@/features/projects/dispatch/server/supabase";
import type { DispatchRequest } from "@/features/projects/dispatch/server/types";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [bookings, tickets] = await Promise.all([
      listRecentBookings(),
      listRecentTickets(),
    ]);

    return Response.json({ bookings, tickets });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Dashboard request failed.";

    return Response.json({ error: message }, { status: 400 });
  }
}

function validateRequest(body: Partial<DispatchRequest>) {
  if (!Array.isArray(body.history)) {
    throw new Error("History must be an array.");
  }

  if (typeof body.message !== "string" || !body.message.trim()) {
    throw new Error("Message is required.");
  }

  for (const message of body.history) {
    if (!message || (message.role !== "user" && message.role !== "assistant")) {
      throw new Error("History contains invalid role.");
    }

    if (typeof message.content !== "string") {
      throw new Error("History contains invalid content.");
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<DispatchRequest>;
    validateRequest(body);

    const response = await runDispatchAssistant({
      conversationId:
        typeof body.conversationId === "string" ? body.conversationId : undefined,
      history: body.history ?? [],
      message: body.message as string,
      enableVoice: Boolean(body.enableVoice ?? true),
    });

    return Response.json(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Dispatch request failed.";

    return Response.json({ error: message }, { status: 400 });
  }
}
