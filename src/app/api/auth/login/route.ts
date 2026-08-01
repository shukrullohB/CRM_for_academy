import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createSession,
  setDemoSessionCookie,
  ensureSeed,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const database = db;
  const body = (await req.json().catch(() => null)) as {
    email?: string;
    password?: string;
    remember?: boolean;
  } | null;

  if (!body?.email || !body?.password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 },
    );
  }

  if (!database) {
    const remember = Boolean(body.remember);
    const demoAccounts = [
      {
        id: 5,
        name: "Shukrullo",
        email: "owner@maktab.uz",
        password: "owner123",
        role: "owner" as const,
      },
      {
        id: 1,
        name: "Akmal",
        email: "manager@maktab.uz",
        password: "manager123",
        role: "manager" as const,
      },
      {
        id: 2,
        name: "Rustam Abdullayev",
        email: "teacher@maktab.uz",
        password: "teacher123",
        role: "teacher" as const,
      },
      {
        id: 3,
        name: "Aziz Karimov",
        email: "student@maktab.uz",
        password: "student123",
        role: "student" as const,
      },
    ];
    const user = demoAccounts.find(
      (account) =>
        account.email === String(body.email).trim().toLowerCase() &&
        account.password === String(body.password),
    );
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }
    await setDemoSessionCookie(user, remember);
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  }

  await ensureSeed();

  const rows = await database
    .select()
    .from(users)
    .where(eq(users.email, String(body.email).trim().toLowerCase()))
    .limit(1);
  const user = rows[0];

  if (!user || !verifyPassword(String(body.password), user.passwordHash)) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 },
    );
  }

  const remember = Boolean(body.remember);
  const token = await createSession(user.id, remember);
  await setSessionCookie(token, remember);

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}
