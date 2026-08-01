"use client";
import { useRouter } from "next/navigation";
import {
  Award, BookOpenCheck, Building2, CalendarDays, Check, ClipboardCheck, FileText,
  GraduationCap, HeartPulse, KeyRound, Mail, Megaphone, MessageCircle, PenLine, Phone,
  ShieldCheck, Sparkles, Star, Users, Wallet,
} from "lucide-react";
import { useAuth } from "@/lib/auth-client";
import { Avatar, Badge, Bar, Btn, Card, Reveal, Ring, fmtUZS, scoreTone, useToast } from "@/components/ui";
import type { ToastTone } from "@/components/ui";
import { HBar, Spark } from "@/components/charts";
import {
  attendanceWeek, classes, homeworks, payments, students, teachers, todayLessons,
} from "@/data/mock";

const roleBadge: Record<string, { label: string; tone: "gold" | "green" | "blue" | "amber" }> = {
  owner: { label: "Owner · Full access", tone: "gold" },
  manager: { label: "Manager · Operations", tone: "blue" },
  teacher: { label: "Teacher · Faculty", tone: "green" },
  student: { label: "Student · 7A", tone: "amber" },
};

type Push = (t: { title: string; desc?: string; tone: ToastTone }) => void;

const moduleList = [
  { name: "Students", icon: Users },
  { name: "Classes", icon: Building2 },
  { name: "Attendance", icon: ClipboardCheck },
  { name: "Homework", icon: BookOpenCheck },
  { name: "Grades & Exams", icon: Award },
  { name: "Payments", icon: Wallet },
  { name: "Announcements", icon: Megaphone },
  { name: "Chat", icon: MessageCircle },
];

export default function ProfileClient() {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  if (!user) return null;

  const teacher = teachers.find((t) => t.name === user.name);
  const student = students.find((s) => s.name === user.name) ?? students[0];
  const myClass = classes.find((c) => c.id === "7A");
  const totalStudents = classes.reduce((n, c) => n + c.count, 0);
  const week = attendanceWeek[attendanceWeek.length - 1];
  const todayTotal = week.present + week.absent + week.late + week.excused;
  const myPayments = payments.filter((p) => p.student === student.name);
  const toGrade = homeworks.filter((h) => h.status === "grading");
  const myLessons = teacher ? todayLessons.filter((l) => l.teacher === teacher.name) : [];
  const teacherHw = teacher ? homeworks.filter((h) => h.teacher === teacher.name) : [];

  const contact: Record<string, { phone?: string; since?: string; id?: string }> = {
    owner: { phone: "+998 90 000 0000", since: "Jan 2018", id: "OWN-01" },
    manager: { phone: "+998 90 000 0001", since: "Aug 2019", id: "MGR-07" },
  };
  const since = teacher?.joined ?? student?.joined ?? contact[user.role]?.since ?? "2020";
  const phone = teacher?.phone ?? (user.role === "student" ? student.guardianPhone : contact[user.role]?.phone) ?? "—";
  const badge = roleBadge[user.role];

  return (
    <div className="space-y-5">
      {/* banner */}
      <Reveal>
        <div className="chalk-bg relative overflow-hidden rounded-2xl border border-pine-800 p-5 text-white sm:p-6">
          <div className="absolute -top-20 -right-16 h-56 w-56 rounded-full bg-gold-400/15 blur-2xl" />
          <div className="flex flex-wrap items-center gap-5">
            <Avatar name={user.name} size={64} ring />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-gold-300 uppercase">
                Profile · Maktab-42, Tashkent
              </p>
              <h2 className="font-display mt-1 text-2xl leading-tight font-extrabold tracking-tight sm:text-[28px]">
                {user.name}
              </h2>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-[12.5px] text-pine-200">
                <Badge tone={badge.tone}>{badge.label}</Badge>
                <span className="font-mono">{user.email}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <Btn variant="gold" icon={PenLine} onClick={() => toast({ title: "Profile editor", desc: "Coming soon in the Settings module", tone: "info" })}>
                Edit profile
              </Btn>
              <Btn icon={KeyRound} onClick={() => router.push("/ai")} className="bg-white/12 text-white hover:bg-white/20">
                Security
              </Btn>
            </div>
          </div>
        </div>
      </Reveal>

      {/* details + role-specific panels */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Reveal delay={40}>
          <Card title="My details" icon={<ShieldCheck size={16} />}>
            <div className="space-y-3">
              <p className="flex items-center gap-3 text-[13px] text-ink/75">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pine-50 text-pine-700"><Mail size={14} /></span>
                {user.email}
              </p>
              <p className="flex items-center gap-3 text-[13px] text-ink/75">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lake-50 text-lake-600"><Phone size={14} /></span>
                {phone}
              </p>
              <p className="flex items-center gap-3 text-[13px] text-ink/75">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-50 text-gold-700"><CalendarDays size={14} /></span>
                Member since {since}
              </p>
              {student && (
                <p className="flex items-center gap-3 text-[13px] text-ink/75">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral-50 text-coral-600"><HeartPulse size={14} /></span>
                  Guardian: <span className="font-bold text-ink">{student.guardian}</span>
                </p>
              )}
              <div className="rounded-xl border border-line bg-paper/60 p-3">
                <p className="font-mono text-[9px] font-bold tracking-[0.14em] text-ink/40 uppercase">Account ID</p>
                <p className="mt-0.5 font-mono text-[12px] font-bold text-pine-800">
                  {student?.id ?? teacher?.id ?? contact?.id}
                </p>
              </div>
            </div>
          </Card>
        </Reveal>

        <div className="space-y-4 lg:col-span-2">
          {user.role === "owner" && <OwnerPanels routerPush={router.push} toast={toast} totalStudents={totalStudents} todayPct={Math.round((week.present / todayTotal) * 100)} />}
          {user.role === "manager" && <ManagerPanels toast={toast} totalStudents={totalStudents} todayPct={Math.round((week.present / todayTotal) * 100)} toGrade={toGrade.length} />}
          {user.role === "teacher" && teacher && <TeacherPanels teacher={teacher} myLessons={myLessons} teacherHw={teacherHw} />}
          {user.role === "student" && student && myClass && <StudentPanels student={student} myClass={myClass} myPayments={myPayments} />}
        </div>
      </div>
    </div>
  );
}

/* ================= owner ================= */

function OwnerPanels({ routerPush, toast, totalStudents, todayPct }: {
  routerPush: (h: string) => void; toast: Push;
  totalStudents: number; todayPct: number;
}) {
  return (
    <>
      <Card title="School at a glance" icon={<Building2 size={16} />} collapsible>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { l: "Students", v: String(totalStudents), icon: GraduationCap, c: "text-pine-700" },
            { l: "Teachers", v: String(teachers.length), icon: Users, c: "text-lake-600" },
            { l: "Collected", v: "263M", icon: Wallet, c: "text-gold-700" },
            { l: "Present today", v: `${todayPct}%`, icon: CalendarDays, c: "text-coral-600" },
          ].map((x) => (
            <div key={x.l} className="rounded-xl border border-line bg-paper/50 p-3">
              <span className={`font-display block text-xl font-extrabold ${x.c}`}>{x.v}</span>
              <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-ink/50"><x.icon size={12} /> {x.l}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 rounded-lg bg-pine-50 px-3 py-2 font-mono text-[10px] font-semibold text-pine-700">
          Collection rate 91% · best month this year · 12 sections operating
        </p>
      </Card>

      <Card title="Access & permissions" icon={<ShieldCheck size={16} />} collapsible>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {moduleList.map((m) => (
            <div key={m.name} className="flex items-center gap-2 rounded-xl border border-line bg-paper/40 px-2.5 py-2">
              <m.icon size={13} className="text-pine-600" />
              <span className="min-w-0 flex-1 truncate text-[11.5px] font-semibold text-ink/75">{m.name}</span>
              <Badge tone="green">Full</Badge>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11.5px] text-ink/50">
          The owner holds unrestricted access to every module and can appoint managers via Settings → Staff.
        </p>
      </Card>

      <Card title="Leadership team" icon={<Star size={16} />} collapsible>
        <div className="space-y-1">
          {teachers.slice(0, 4).map((t) => (
            <div key={t.id} className="flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-pine-50">
              <Avatar name={t.name} size={34} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-bold text-ink">{t.name}</p>
                <p className="text-[10.5px] text-ink/50">{t.subject} · {t.classes.join(", ")}</p>
              </div>
              <Badge tone={t.rating >= 4.6 ? "green" : "amber"}>{t.rating.toFixed(1)} ★</Badge>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

/* ================= manager ================= */

function ManagerPanels({ toast, totalStudents, todayPct, toGrade }: {
  toast: Push;
  totalStudents: number; todayPct: number; toGrade: number;
}) {
  const overdue = payments.filter((p) => p.status === "overdue");
  return (
    <>
      <Card title="Operations today" icon={<ClipboardCheck size={16} />} collapsible>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { l: "Students", v: String(totalStudents), icon: GraduationCap, c: "text-pine-700" },
            { l: "To grade", v: String(toGrade), icon: BookOpenCheck, c: "text-gold-700" },
            { l: "Overdue fees", v: String(overdue.length), icon: Wallet, c: "text-coral-600" },
            { l: "Present today", v: `${todayPct}%`, icon: CalendarDays, c: "text-lake-600" },
          ].map((x) => (
            <div key={x.l} className="rounded-xl border border-line bg-paper/50 p-3">
              <span className={`font-display block text-xl font-extrabold ${x.c}`}>{x.v}</span>
              <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-ink/50"><x.icon size={12} /> {x.l}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="My to-do" icon={<PenLine size={16} />} collapsible>
        <div className="space-y-1">
          {[
            { t: "Grade 3 homework sets before 18:00", icon: BookOpenCheck },
            { t: "Call guardians of 3 at-risk students", icon: Users },
            { t: "Publish Saturday conference reminder", icon: Megaphone },
            { t: "Approve Bobur Qodirov's leave (Oct 20–22)", icon: CalendarDays },
          ].map((x, i) => (
            <div key={x.t} className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-pine-50">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-pine-100 text-pine-700"><Check size={13} strokeWidth={3} /></span>
              <span className="flex-1 text-[12.5px] font-semibold text-ink/75">{x.t}</span>
              <Badge tone={i < 2 ? "red" : "gray"}>{i < 2 ? "Due today" : "This week"}</Badge>
            </div>
          ))}
        </div>
        <Btn className="mt-2" icon={Sparkles} onClick={() => toast({ title: "AI prioritised your queue", desc: "Top 3 tasks sorted by deadline and impact", tone: "success" })}>
          Let AI prioritise
        </Btn>
      </Card>

      <Card title="At-risk students" icon={<Award size={16} />} collapsible
        action={<Badge tone="red">3 critical</Badge>}>
        <div className="space-y-1">
          {[...students].filter((s) => s.risk >= 30).sort((a, b) => b.risk - a.risk).slice(0, 3).map((s) => (
            <div key={s.id} className="flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-pine-50">
              <Avatar name={s.name} size={32} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-bold text-ink">{s.name} <span className="font-mono text-[10px] font-semibold text-ink/40">· {s.grade}</span></p>
                <p className="truncate text-[10.5px] text-ink/50">{s.riskReasons[0]}</p>
              </div>
              <div className="w-24">
                <Bar value={s.attendance} h={5} color="var(--color-coral-500)" />
                <p className="mt-0.5 text-right font-mono text-[9px] font-bold text-coral-600">{s.attendance}%</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

/* ================= teacher ================= */

function TeacherPanels({ teacher, myLessons, teacherHw }: {
  teacher: (typeof teachers)[number]; myLessons: typeof todayLessons; teacherHw: typeof homeworks;
}) {
  const classes = teacher.classes;
  return (
    <>
      <Card title="Teaching load" icon={<BookOpenCheck size={16} />} collapsible>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { l: "Rating", v: `${teacher.rating.toFixed(1)} ★`, c: "text-gold-700" },
            { l: "Weekly load", v: `${teacher.load}h`, c: "text-pine-700" },
            { l: "Salary", v: fmtUZS(teacher.salary), c: "text-lake-600" },
            { l: "Classes", v: String(classes.length), c: "text-coral-600" },
          ].map((x) => (
            <div key={x.l} className="rounded-xl border border-line bg-paper/50 p-3">
              <span className={`font-display block text-lg font-extrabold ${x.c}`}>{x.v}</span>
              <span className="mt-0.5 block text-[11px] font-medium text-ink/50">{x.l}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-line/70 bg-paper/60 p-3">
          <p className="mb-1.5 font-mono text-[9px] font-bold tracking-[0.14em] text-ink/40 uppercase">Subjects & classes</p>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-lg bg-pine-900 px-2 py-0.5 text-[10.5px] font-bold text-white">{teacher.subject}</span>
            {classes.map((c) => (
              <span key={c} className="rounded-lg border border-line bg-white px-2 py-0.5 text-[10.5px] font-bold text-ink/60">{c}</span>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <Spark data={teacher.trend} w={160} h={40} color="var(--color-pine-500)" />
            <p className="text-[11px] text-ink/50">{teacher.trend[0].toFixed(1)} → {teacher.trend[teacher.trend.length - 1].toFixed(1)} rating trend</p>
          </div>
        </div>
      </Card>

      <Card title="Today's classes" icon={<CalendarDays size={16} />} collapsible>
        <div className="space-y-1">
          {myLessons.length ? myLessons.map((l) => (
            <div key={l.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-pine-50">
              <span className="w-11 shrink-0 text-right font-mono text-[11px] font-bold text-ink/55 tabular">{l.time}</span>
              <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: l.subjectColor }} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-bold text-ink">{l.subject} <Badge tone="gray">{l.klass}</Badge></span>
                <span className="block text-[10.5px] text-ink/50">Room {l.room} · {l.end}</span>
              </span>
              <Badge tone={l.status === "done" ? "green" : l.status === "live" ? "amber" : "gray"}>{l.status}</Badge>
            </div>
          )) : (
            <p className="rounded-xl border border-line px-3 py-4 text-center font-mono text-[11px] text-ink/40">No classes today</p>
          )}
        </div>
      </Card>

      <Card title="My grading queue" icon={<Award size={16} />} collapsible
        action={<Badge tone="amber">{teacherHw.filter((h) => h.status === "grading").length} to grade</Badge>}>
        <div className="space-y-1">
          {teacherHw.slice(0, 3).map((h) => (
            <div key={h.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-pine-50">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-bold text-ink">{h.title}</span>
                <span className="block text-[10.5px] text-ink/50">{h.subject} · {h.klass} · due {h.dueIn}</span>
              </span>
              <span className="font-mono text-[11px] font-bold text-ink/60 tabular">{h.submitted}/{h.total}</span>
              <Bar value={(h.submitted / h.total) * 100} h={4} color="var(--color-lake-500)" className="w-16" />
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

/* ================= student ================= */

function StudentPanels({ student, myClass, myPayments }: {
  student: (typeof students)[number];
  myClass: (typeof classes)[number];
  myPayments: typeof payments;
}) {
  const subjects = ["Mathematics", "English", "Physics", "History", "IT & CS"];
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Academic snapshot" icon={<GraduationCap size={16} />} collapsible>
          <div className="flex items-center gap-5">
            <Ring value={student.gpa * 20} color="var(--color-pine-500)" size={96}>
              <span className="font-display text-lg font-extrabold text-ink">{student.gpa.toFixed(1)}</span>
              <span className="font-mono text-[8px] tracking-widest text-ink/40 uppercase">gpa</span>
            </Ring>
            <Ring value={student.attendance} color="var(--color-lake-500)" size={96}>
              <span className="font-display text-lg font-extrabold text-ink">{student.attendance}%</span>
              <span className="font-mono text-[8px] tracking-widest text-ink/40 uppercase">present</span>
            </Ring>
          </div>
          <div className="mt-3 rounded-xl border border-line bg-paper/60 p-3">
            <p className="mb-1 font-mono text-[9px] font-bold tracking-[0.14em] text-ink/40 uppercase">My class · {myClass.id}</p>
            <div className="flex flex-wrap gap-1.5">
              {myClass.subjects.map((s) => (
                <span key={s} className="rounded-lg border border-line bg-white px-2 py-0.5 text-[10.5px] font-bold text-ink/60">{s}</span>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-ink/50">Homeroom: <span className="font-bold text-ink/75">{myClass.teacher}</span> · Room {myClass.room}</p>
          </div>
        </Card>

        <Card title="Grades by subject" icon={<Award size={16} />} collapsible>
          <div className="space-y-2">
            {subjects.map((s, i) => {
              const score = Math.max(2, Math.min(5, student.gpa + ((i * 37 + student.id.charCodeAt(5)) % 11) / 10 - 0.5));
              return (
                <HBar key={s} label={s} value={score} max={5} delay={i * 80}
                  color={score >= 4 ? "var(--color-pine-500)" : score >= 3 ? "var(--color-gold-500)" : "var(--color-coral-500)"}
                  right={<Badge tone={scoreTone(score)}>{score.toFixed(1)}</Badge>} />
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-line p-3">
            <Spark data={student.trend} w={120} h={36} color="var(--color-pine-500)" />
            <p className="text-[11px] text-ink/50">{student.trend[7] >= student.trend[0] ? "Improving" : "Declining"} · 8-term trend</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Guardian & medical" icon={<HeartPulse size={16} />} collapsible>
          <div className="space-y-3">
            <p className="flex items-center gap-3 text-[13px] text-ink/75">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pine-50 text-pine-700"><Users size={14} /></span>
              {student.guardian} · {student.guardianPhone}
            </p>
            <p className="flex items-center gap-3 text-[13px] text-ink/75">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral-50 text-coral-600"><HeartPulse size={14} /></span>
              Blood <Badge tone="red">{student.blood}</Badge> · Allergy: {student.allergy}
            </p>
            <p className="rounded-lg bg-pine-50 px-3 py-2 font-mono text-[10px] font-semibold text-pine-700">
              Insurance valid until Aug 2026 · checkup passed Sep 2025
            </p>
          </div>
        </Card>

        <Card title="Recent payments" icon={<Wallet size={16} />} collapsible
          action={<Badge tone={student.balance ? "red" : "green"}>{student.balance ? "Balance due" : "All clear"}</Badge>}>
          <div className="space-y-1">
            {myPayments.length ? myPayments.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl px-3 py-2 transition-colors hover:bg-pine-50">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-bold text-ink">{p.item}</p>
                  <p className="font-mono text-[9.5px] text-ink/40">{p.invoice} · {p.method} · {p.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12px] font-bold tabular">{fmtUZS(p.amount)}</span>
                  <Badge tone={p.status === "paid" ? "green" : p.status === "pending" ? "amber" : "red"}>{p.status}</Badge>
                </div>
              </div>
            )) : (
              <p className="rounded-xl border border-line px-3 py-4 text-center font-mono text-[11px] text-ink/40">No payments on record</p>
            )}
          </div>
          <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-gold-50 px-3 py-2 text-[11px] font-semibold text-gold-800">
            <FileText size={12} /> Documents & certificates available in your student file
          </p>
        </Card>
      </div>
    </>
  );
}
