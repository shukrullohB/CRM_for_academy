import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { homeworkFiles } from "@/db/schema";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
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
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const homeworkId = Number(new URL(req.url).searchParams.get("homeworkId"));
  if (!Number.isInteger(homeworkId)) {
    return NextResponse.json(
      { error: "homeworkId is required" },
      { status: 400 },
    );
  }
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
