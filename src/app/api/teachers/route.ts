import { NextResponse } from "next/server";
import { db } from "@/db";
import { teachers } from "@/db/schema";
import { demoAddTeacher, demoListTeachers } from "@/lib/demo-store";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

function parseClasses(body: Record<string, unknown>): string[] {
  if (Array.isArray(body.classes)) {
    return body.classes.map((c) => String(c).trim().toUpperCase()).filter(Boolean);
  }
  return String(body.classesText ?? "")
    .split(",")
    .map((x) => x.trim().toUpperCase())
    .filter(Boolean);
}

export async function GET() {
  const database = db;
  if (!database) {
    return NextResponse.json({ teachers: demoListTeachers() });
  }
  await ensureSeed();
  const rows = await database.select().from(teachers);
  return NextResponse.json({ teachers: rows });
}

export async function POST(req: Request) {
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
  const classes = parseClasses(body);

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

  const database = db;
  if (!database) {
    const result = demoAddTeacher({
      name,
      subject,
      email,
      phone,
      classes,
      load: Number(body.load ?? 20),
      salary: Number(body.salary ?? 7_000_000),
    });
    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status ?? 400 },
      );
    }
    return NextResponse.json({ teacher: result.teacher }, { status: 201 });
  }

  await ensureSeed();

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
        classesText: classes.join(","),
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
