import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { classes } from "@/db/schema";
import { demoAddClass, demoListClasses } from "@/lib/demo-store";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const database = db;
  if (!database) {
    return NextResponse.json({ classes: demoListClasses() });
  }
  await ensureSeed();
  const rows = await database.select().from(classes);
  return NextResponse.json({ classes: rows });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json(
      { error: "Sign in to create classes" },
      { status: 401 },
    );
  if (session.role !== "manager" && session.role !== "owner") {
    return NextResponse.json(
      { error: "Only managers can create classes" },
      { status: 403 },
    );
  }

  const body = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body)
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );

  const grade = Number(body.grade);
  const section = String(body.section ?? "")
    .trim()
    .toUpperCase();
  const room = String(body.room ?? "").trim();
  const teacher = String(body.teacher ?? "").trim();
  const capacity = Number(body.capacity ?? 28);

  if (!Number.isInteger(grade) || grade < 1 || grade > 12) {
    return NextResponse.json(
      { error: "Grade must be between 1 and 12" },
      { status: 400 },
    );
  }
  if (!/^[A-C]$/.test(section)) {
    return NextResponse.json(
      { error: "Section must be A, B or C" },
      { status: 400 },
    );
  }
  if (!room)
    return NextResponse.json({ error: "Room is required" }, { status: 400 });
  if (!teacher)
    return NextResponse.json(
      { error: "Homeroom teacher is required" },
      { status: 400 },
    );
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 40) {
    return NextResponse.json(
      { error: "Capacity must be between 1 and 40" },
      { status: 400 },
    );
  }

  const database = db;
  if (!database) {
    const result = demoAddClass({ grade, section, room, teacher, capacity });
    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status ?? 400 },
      );
    }
    return NextResponse.json({ klass: result.klass }, { status: 201 });
  }

  await ensureSeed();

  const id = `${grade}${section}`;
  const existing = await database
    .select({ id: classes.id })
    .from(classes)
    .where(eq(classes.id, id))
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json(
      { error: `Class ${id} already exists — pick another section` },
      { status: 409 },
    );
  }

  const inserted = await database
    .insert(classes)
    .values({
      id,
      grade,
      section,
      room,
      teacher,
      capacity,
      count: 0,
      avg: 4.0,
      attendance: 95,
    })
    .returning();

  return NextResponse.json({ klass: inserted[0] }, { status: 201 });
}
