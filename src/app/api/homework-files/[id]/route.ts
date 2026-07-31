import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { homeworkFiles } from "@/db/schema";
import { demoGetHomeworkFile } from "@/lib/demo-store";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await ctx.params;
  const fileId = Number(id);

  const database = db;
  if (!database) {
    const file = demoGetHomeworkFile(fileId);
    if (!file)
      return NextResponse.json({ error: "File not found" }, { status: 404 });

    const download = new URL(req.url).searchParams.get("download") === "1";
    const bytes = Buffer.from(file.data, "base64");
    const safeName = file.name.replace(/[^\w.-]+/g, "_");

    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(bytes.length),
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${safeName}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  }

  await ensureSeed();

  const rows = await database
    .select()
    .from(homeworkFiles)
    .where(eq(homeworkFiles.id, fileId))
    .limit(1);
  const file = rows[0];
  if (!file)
    return NextResponse.json({ error: "File not found" }, { status: 404 });

  const download = new URL(req.url).searchParams.get("download") === "1";
  const bytes = Buffer.from(file.data, "base64");
  const safeName = file.name.replace(/[^\w.-]+/g, "_");

  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(bytes.length),
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${safeName}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}

