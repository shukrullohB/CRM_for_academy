import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sessions } from "@/db/schema";
import { SESSION_COOKIE, clearSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const database = db;
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token && database) {
    await database
      .delete(sessions)
      .where(eq(sessions.token, token))
      .catch(() => {});
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
