import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const database = db;
  if (!database) {
    return Response.json({ ok: false, database: false }, { status: 503 });
  }
  try {
    await database.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
