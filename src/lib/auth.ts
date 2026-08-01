import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { and, count, eq, gt } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import {
  classes as classesT,
  homeworkFiles,
  homeworks,
  payments as paymentsT,
  sessions,
  students as studentsT,
  teachers as teachersT,
  users,
} from "@/db/schema";
import {
  classes as classSeed,
  homeworks as hwSeed,
  payments as paySeed,
  students as studentSeed,
  teachers as teacherSeed,
} from "@/data/mock";

export const SESSION_COOKIE = "maktab_sid";
const DEMO_SESSION_COOKIE = "maktab_demo_user";

export type Role = "owner" | "manager" | "teacher" | "student";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

/* ---- password helpers (scrypt, salt:hash) ---- */

export function hashPassword(pw: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pw, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(
  pw: string,
  stored: string | null | undefined,
): boolean {
  if (!stored) return false;
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, hash] = parts;
  try {
    const candidate = scryptSync(pw, salt, 64);
    return timingSafeEqual(candidate, Buffer.from(hash, "hex"));
  } catch {
    return false;
  }
}

/* ---- sessions ---- */

export async function createSession(
  userId: number,
  remember: boolean,
): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(
    Date.now() + (remember ? 30 : 12) * 24 * 3600 * 1000,
  );
  if (!db) {
    throw new Error("DATABASE_URL is required");
  }
  await db.insert(sessions).values({ token, userId, expiresAt });
  return token;
}

export async function setSessionCookie(token: string, remember: boolean) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: remember ? 30 * 24 * 3600 : 12 * 3600,
  });
}

function encodeDemoSession(user: SessionUser): string {
  return encodeURIComponent(JSON.stringify(user));
}

function decodeDemoSession(value: string): SessionUser | null {
  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as SessionUser;
    if (
      !parsed ||
      !parsed.id ||
      !parsed.name ||
      !parsed.email ||
      !parsed.role
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function setDemoSessionCookie(
  user: SessionUser,
  remember: boolean,
) {
  const store = await cookies();
  store.set(DEMO_SESSION_COOKIE, encodeDemoSession(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: remember ? 30 * 24 * 3600 : 12 * 3600,
  });
}

export async function clearDemoSessionCookie() {
  const store = await cookies();
  store.delete(DEMO_SESSION_COOKIE);
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(DEMO_SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();

  if (!hasDatabase || !db) {
    const demo = store.get(DEMO_SESSION_COOKIE)?.value;
    return demo ? decodeDemoSession(demo) : null;
  }
  try {
    const token = store.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())))
      .limit(1);
    if (rows.length === 0) return null;
    return { ...rows[0], role: rows[0].role as Role };
  } catch {
    return null;
  }
}

export function roleHome(role: Role): string {
  switch (role) {
    case "manager":
    case "owner":
    case "student":
      return "/";
    case "teacher":
      return "/homework";
    default:
      return "/";
  }
}

/* ---- tiny PDF for seeding ---- */

export function makePdf(title: string, lines: string[]): string {
  const esc = (s: string) =>
    s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const ascii = (s: string) => s.replace(/[^\x20-\x7e]/g, "");
  const content =
    `BT /F1 20 Tf 56 760 Td (${esc(ascii(title))}) Tj ET\n` +
    lines
      .map(
        (l, i) => `BT /F2 12 Tf 56 ${724 - i * 20} Td (${esc(ascii(l))}) Tj ET`,
      )
      .join("\n");
  const objs = [
    `<< /Type /Catalog /Pages 2 0 R >>`,
    `<< /Type /Pages /Kids [3 0 R] /Count 1 >>`,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>`,
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((o) => {
    offsets.push(pdf.length);
    pdf += `${offsets.length} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf +=
    `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
    offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("") +
    `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "binary").toString("base64");
}

/* ---- idempotent seed ---- */

let seedDone = false;

export async function ensureSeed(): Promise<void> {
  if (!hasDatabase || !db) {
    return;
  }
  if (seedDone) return;
  try {
    const [c] = await db.select({ n: count() }).from(users);
    if (c.n > 0) {
      seedDone = true;
      return;
    }

    // users
    await db.insert(users).values([
      {
        name: "Shukrullo",
        email: "owner@maktab.uz",
        passwordHash: hashPassword("owner123"),
        role: "owner",
        phone: "+998 90 000 0000",
      },
      {
        name: "Akmal",
        email: "manager@maktab.uz",
        passwordHash: hashPassword("manager123"),
        role: "manager",
        phone: "+998 90 000 0001",
      },
      {
        name: "Rustam Abdullayev",
        email: "teacher@maktab.uz",
        passwordHash: hashPassword("teacher123"),
        role: "teacher",
        phone: "+998 90 111 2233",
      },
      {
        name: "Aziz Karimov",
        email: "student@maktab.uz",
        passwordHash: hashPassword("student123"),
        role: "student",
        phone: "+998 90 123 4501",
      },
    ]);

    // students (convert GPA ×100)
    await db.insert(studentsT).values(
      studentSeed.map((s) => ({
        id: s.id,
        name: s.name,
        grade: s.grade,
        gender: s.gender,
        gpa: Math.round(s.gpa * 100),
        attendance: s.attendance,
        risk: s.risk,
        riskReasons: JSON.stringify(s.riskReasons),
        balance: s.balance,
        guardian: s.guardian,
        guardianPhone: s.guardianPhone,
        blood: s.blood,
        allergy: s.allergy,
        behavior: s.behavior,
        joined: s.joined,
      })),
    );

    // teachers
    await db.insert(teachersT).values(
      teacherSeed.map((t) => ({
        id: t.id,
        name: t.name,
        subject: t.subject,
        classesText: t.classes.join(","),
        phone: t.phone,
        email: t.email,
        rating: Math.round(t.rating * 100),
        load: t.load,
        salary: t.salary,
        status: t.status,
        joined: t.joined,
      })),
    );

    // classes
    await db.insert(classesT).values(
      classSeed.map((c) => ({
        id: c.id,
        grade: c.grade,
        section: c.section,
        room: c.room,
        teacher: c.teacher,
        count: c.count,
        capacity: c.capacity,
        avg: Math.round(c.avg * 100),
        attendance: c.attendance,
      })),
    );

    // homework
    const hwRows = await db
      .insert(homeworks)
      .values(
        hwSeed.map((h) => ({
          title: h.title,
          subject: h.subject,
          klass: h.klass,
          due: h.due,
          dueIn: h.dueIn,
          submitted: h.submitted,
          total: h.total,
          status: h.status,
          teacher: h.teacher,
          ai: Boolean(h.ai),
          attachments: h.attachments,
        })),
      )
      .returning({ id: homeworks.id, title: homeworks.title });

    // seed PDFs
    const first2 = hwRows.slice(0, 2);
    if (first2.length > 0) {
      await db.insert(homeworkFiles).values([
        {
          homeworkId: first2[0].id,
          name: "problem-set-12.pdf",
          size: 0,
          data: makePdf("Quadratic equations - problem set 12", [
            "Class 7A - Mathematics - Mr. Rustam Abdullayev",
            "",
            "1. Solve 3x - 7 = 2x + 5",
            "2. Factor x^2 - 9x + 20",
            "3. Rectangle perimeter 36cm, length 4cm more than width.",
            "   Find both sides.",
            "",
            "Submit as a single PDF before the deadline.",
          ]),
          uploadedBy: "Rustam Abdullayev",
        },
        {
          homeworkId: first2[0].id,
          name: "answer-key-teachers.pdf",
          size: 0,
          data: makePdf("Answer key (teachers only)", [
            "1. x = 12   2. (x-4)(x-5)   3. 7 x 11 cm, 77 cm^2",
          ]),
          uploadedBy: "Rustam Abdullayev",
        },
        {
          homeworkId: first2[1].id,
          name: "essay-rubric.pdf",
          size: 0,
          data: makePdf("Essay rubric - My favourite season", [
            "Grammar 30% - Vocabulary 30% - Structure 25% - Creativity 15%",
            "Minimum 80 words. Use at least 5 time linkers.",
          ]),
          uploadedBy: "Dilbar Xusanova",
        },
      ]);
    }

    // payments
    await db.insert(paymentsT).values(
      paySeed.map((p) => ({
        id: p.id,
        student: p.student,
        klass: p.klass,
        item: p.item,
        amount: p.amount,
        method: p.method,
        status: p.status,
        date: p.date,
        invoice: p.invoice,
      })),
    );

    seedDone = true;
    console.log("[seed] database seeded successfully");
  } catch (e) {
    console.error("[seed] failed:", e);
  }
}
