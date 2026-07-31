import { NextResponse } from "next/server";
import { db } from "@/db";
import { homeworkFiles, homeworks } from "@/db/schema";
import { demoAddHomework, demoListHomeworks } from "@/lib/demo-store";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const database = db;
  if (!database) {
    return NextResponse.json({ homeworks: demoListHomeworks() });
  }
  await ensureSeed();
  const rows = await database.select().from(homeworks).orderBy();
  return NextResponse.json({ homeworks: rows });
}

const MAX_PDF = 10 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json(
      { error: "Sign in to assign homework" },
      { status: 401 },
    );

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data" },
      { status: 400 },
    );
  }

  const title = String(form.get("title") ?? "").trim();
  const subject = String(form.get("subject") ?? "").trim();
  const klass = String(form.get("klass") ?? "").trim();
  const due = String(form.get("due") ?? "—").trim();
  const dueIn = String(form.get("dueIn") ?? "—").trim();
  const total = Math.max(0, Number(form.get("total") ?? 0));
  const ai = form.get("ai") === "true";

  if (title.length < 4)
    return NextResponse.json(
      { error: "Title must be at least 4 characters" },
      { status: 400 },
    );
  if (!subject)
    return NextResponse.json({ error: "Subject is required" }, { status: 400 });
  if (!klass)
    return NextResponse.json({ error: "Class is required" }, { status: 400 });

  const files = form
    .getAll("files")
    .filter((f): f is File => f instanceof File && f.size > 0);
  for (const f of files) {
    const isPdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name);
    if (!isPdf)
      return NextResponse.json(
        {
          error: `“${f.name}” is not a PDF — only PDF attachments are allowed`,
        },
        { status: 400 },
      );
    if (f.size > MAX_PDF)
      return NextResponse.json(
        { error: `“${f.name}” exceeds the 10 MB limit` },
        { status: 400 },
      );
  }

  const processedFiles = [];
  for (const f of files) {
    const buf = Buffer.from(await f.arrayBuffer());
    processedFiles.push({
      name: f.name,
      size: f.size,
      data: buf.toString("base64"),
    });
  }

  const database = db;
  if (!database) {
    const hw = demoAddHomework({
      title,
      subject,
      klass,
      due,
      dueIn,
      total,
      ai,
      teacher: session.name,
      files: processedFiles,
    });
    return NextResponse.json(
      {
        homework: hw,
        files: processedFiles.map((f) => ({ name: f.name, size: f.size })),
      },
      { status: 201 },
    );
  }

  await ensureSeed();

  const inserted = await database
    .insert(homeworks)
    .values({
      title,
      subject,
      klass,
      due,
      dueIn,
      submitted: 0,
      total,
      status: "open",
      teacher: session.name,
      ai,
      attachments: files.length,
    })
    .returning();

  for (const pf of processedFiles) {
    await database.insert(homeworkFiles).values({
      homeworkId: inserted[0].id,
      name: pf.name,
      size: pf.size,
      data: pf.data,
      uploadedBy: session.name,
    });
  }

  return NextResponse.json(
    {
      homework: inserted[0],
      files: processedFiles.map((f) => ({ name: f.name, size: f.size })),
    },
    { status: 201 },
  );
}

