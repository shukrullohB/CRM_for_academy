import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const database = db;
  if (!database) {
    return Response.json(
      { ok: true, database: false, mode: "demo" },
      { status: 200 },
    );
  }
  try {
    await database.execute(sql`select 1`);
    return Response.json({ ok: true, database: true, mode: "postgres" });
  } catch {
    return Response.json({ ok: false, database: false }, { status: 500 });
  }
}

