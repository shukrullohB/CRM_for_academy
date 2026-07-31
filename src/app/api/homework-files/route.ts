import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { homeworkFiles } from "@/db/schema";
import { demoListHomeworkFiles } from "@/lib/demo-store";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const homeworkId = Number(new URL(req.url).searchParams.get("homeworkId"));
  if (!Number.isInteger(homeworkId)) {
    return NextResponse.json(
      { error: "homeworkId is required" },
      { status: 400 },
    );
  }

  const database = db;
  if (!database) {
    const files = demoListHomeworkFiles(homeworkId);
    return NextResponse.json({ files });
  }

  await ensureSeed();

  const rows = await database
    .select({
      id: homeworkFiles.id,
      name: homeworkFiles.name,
      size: homeworkFiles.size,
      uploadedBy: homeworkFiles.uploadedBy,
      createdAt: homeworkFiles.createdAt,
    })
    .from(homeworkFiles)
    .where(eq(homeworkFiles.homeworkId, homeworkId));
  return NextResponse.json({ files: rows });
}

