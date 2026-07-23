import { NextResponse } from "next/server";
import { db } from "@/db";
import { teachers } from "@/db/schema";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const database = db;
  if (!database) {
    return NextResponse.json({ teachers: [] });
  }
  await ensureSeed();
  const rows = await database.select().from(teachers);
  return NextResponse.json({ teachers: rows });
}

export async function POST(req: Request) {
  const database = db;
  if (!database) {
    return NextResponse.json(
      { error: "DATABASE_URL is required" },
      { status: 503 },
    );
  }
  await ensureSeed();
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json(
      { error: "Sign in to add teachers" },
      { status: 401 },
    );

  const body = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body)
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );

  const name = String(body.name ?? "").trim();
  const subject = String(body.subject ?? "").trim();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  const phone = String(body.phone ?? "").trim();

  if (name.length < 3)
    return NextResponse.json(
      { error: "Teacher name must be at least 3 characters" },
      { status: 400 },
    );
  if (!subject)
    return NextResponse.json({ error: "Subject is required" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json(
      { error: "Enter a valid email address" },
      { status: 400 },
    );
  if (!/^\+?[\d\s-]{7,}$/.test(phone))
    return NextResponse.json(
      { error: "Enter a valid phone number" },
      { status: 400 },
    );

  const id = `T-${String(Date.now()).slice(-4)}`;
  try {
    const inserted = await database
      .insert(teachers)
      .values({
        id,
        name,
        subject,
        email,
        phone,
        classesText: String(body.classesText ?? "").trim(),
        rating: Math.min(5, Math.max(1, Number(body.rating ?? 4.5))),
        load: Math.min(35, Math.max(1, Number(body.load ?? 20))),
        salary: Math.max(0, Number(body.salary ?? 7000000)),
        status: "On campus",
        joined: new Date().toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
      })
      .returning();
    return NextResponse.json({ teacher: inserted[0] }, { status: 201 });
  } catch (e) {
    if (String((e as { code?: string }).code) === "23505") {
      return NextResponse.json(
        { error: "A teacher with this email already exists" },
        { status: 409 },
      );
    }
    throw e;
  }
}
