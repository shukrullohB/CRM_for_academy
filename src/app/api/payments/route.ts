import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { demoListPayments, demoUpdatePayment } from "@/lib/demo-store";
import { ensureSeed, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function checkManager() {
  const session = await getSessionUser();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Sign in to view finance" },
        { status: 401 },
      ),
    };
  }
  if (session.role !== "manager" && session.role !== "owner") {
    return {
      error: NextResponse.json(
        { error: "Payments are restricted to Owner and Manager roles" },
        { status: 403 },
      ),
    };
  }
  return { session };
}

export async function GET() {
  const gate = await checkManager();
  if ("error" in gate) return gate.error;

  const database = db;
  if (!database) {
    return NextResponse.json({ payments: demoListPayments() });
  }

  await ensureSeed();
  const rows = await database.select().from(payments);
  return NextResponse.json({ payments: rows });
}

export async function PATCH(req: Request) {
  const gate = await checkManager();
  if ("error" in gate) return gate.error;

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    status?: string;
  } | null;
  if (
    !body?.id ||
    !["paid", "pending", "overdue"].includes(body.status ?? "")
  ) {
    return NextResponse.json(
      { error: "id and a valid status are required" },
      { status: 400 },
    );
  }

  const database = db;
  if (!database) {
    const result = demoUpdatePayment(body.id, body.status!);
    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status ?? 400 },
      );
    }
    return NextResponse.json({ payment: result.payment });
  }

  await ensureSeed();

  const updated = await database
    .update(payments)
    .set({
      status: body.status,
      date: body.status === "paid" ? "Just now" : undefined,
    })
    .where(eq(payments.id, body.id))
    .returning();

  if (updated.length === 0)
    return NextResponse.json(
      { error: "Transaction not found" },
      { status: 404 },
    );
  return NextResponse.json({ payment: updated[0] });
}

