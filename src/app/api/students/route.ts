import { NextResponse } from "next/server";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { students } from "@/db/schema";
import { demoAddStudent, demoListStudents } from "@/lib/demo-store";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const database = db;
  if (!database) {
    return NextResponse.json({ students: demoListStudents() });
  }
  await ensureSeed();
  const rows = await database.select().from(students);
  return NextResponse.json({ students: rows });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json(
      { error: "Sign in to add students" },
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
  const grade = String(body.grade ?? "")
    .trim()
    .toUpperCase();
  const guardian = String(body.guardian ?? "").trim();
  const guardianPhone = String(body.guardianPhone ?? "").trim();

  if (name.length < 3)
    return NextResponse.json(
      { error: "Student name must be at least 3 characters" },
      { status: 400 },
    );
  if (!/^\d{1,2}[A-C]$/.test(grade))
    return NextResponse.json(
      { error: "Class must look like 7A, 10B…" },
      { status: 400 },
    );
  if (!guardian)
    return NextResponse.json(
      { error: "Guardian name is required" },
      { status: 400 },
    );
  if (!/^\+?[\d\s-]{7,}$/.test(guardianPhone))
    return NextResponse.json(
      { error: "Enter a valid guardian phone number" },
      { status: 400 },
    );

  const database = db;
  if (!database) {
    const result = demoAddStudent({
      name,
      grade,
      gender: String(body.gender ?? "M"),
      guardian,
      guardianPhone,
      blood: String(body.blood ?? "O+"),
      allergy: String(body.allergy ?? "None"),
      balance: Number(body.balance ?? 0),
    });
    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status ?? 400 },
      );
    }
    return NextResponse.json({ student: result.student }, { status: 201 });
  }

  await ensureSeed();

  const [c] = await database.select({ n: count() }).from(students);
  const id = `ST-${1500 + c.n}`;
  const exists = await database
    .select({ id: students.id })
    .from(students)
    .where(eq(students.name, name))
    .limit(1);
  if (exists.length > 0) {
    return NextResponse.json(
      { error: `${name} is already enrolled — check the directory` },
      { status: 409 },
    );
  }

  const inserted = await database
    .insert(students)
    .values({
      id,
      name,
      grade,
      gender: String(body.gender ?? "M"),
      gpa: Number(body.gpa ?? 4.0),
      attendance: Number(body.attendance ?? 95),
      risk: Number(body.risk ?? 10),
      balance: Number(body.balance ?? 0),
      guardian,
      guardianPhone,
      blood: String(body.blood ?? "O+"),
      allergy: String(body.allergy ?? "None"),
      behavior: "Good",
      joined: new Date().toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      }),
    })
    .returning();

  return NextResponse.json({ student: inserted[0] }, { status: 201 });
}
