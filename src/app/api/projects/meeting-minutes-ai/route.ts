import type { NextRequest } from "next/server";

import { generateMeetingMinutes } from "@/features/projects/meeting-minutes/server/meeting-minutes-service";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio");

    if (!(audio instanceof File)) {
      throw new Error("Audio file is required.");
    }

    const response = await generateMeetingMinutes(audio);

    return Response.json(response, {
      headers: {
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Meeting minutes request failed.";

    return Response.json({ error: message }, { status: 400 });
  }
}
