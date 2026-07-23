import { NextResponse } from "next/server";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeed();
  const user = await getSessionUser();
  return NextResponse.json({ user: user ?? null });
}
