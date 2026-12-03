import { NextRequest, NextResponse } from "next/server";
import { destroySession } from "@/lib/sessionStore";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { sessionId?: string };
    if (body.sessionId) {
      await destroySession(body.sessionId);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
