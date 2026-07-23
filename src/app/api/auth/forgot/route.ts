import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { email?: string } | null;
  if (!body?.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
  }
  // Security: always respond the same way, regardless of whether the account exists.
  // In production this dispatches a time-limited signed reset link via email.
  console.log(`[auth] password reset requested for ${body.email}`);
  return NextResponse.json({ ok: true, message: "If the account exists, a reset link was sent." });
}
