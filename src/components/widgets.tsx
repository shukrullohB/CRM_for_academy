"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle, ArrowRight, Award, BarChart3, BookOpenCheck, CalendarDays, Check,
  ChevronLeft, ChevronRight, ClipboardCheck, Clock, FileText, Megaphone, MessageCircle,
  Paperclip, Pin, Sparkles, UserPlus, Wallet, Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  aiRecommendations, activity, announcements, attendanceWeek, chatThreads, classes,
  homeworks, overduePayments, payments, performanceTrend, recentGrades,
  revenueByMethod, revenueMonthly, riskStudents, students, teachers, todayAttendance,
  todayLessons, topStudents,
} from "@/data/mock";
import { useAuth } from "@/lib/auth-client";
import {
  Avatar, Badge, Bar, Btn, Card, Dot, Reveal, Ring, RiskMeter, fmtInt, fmtUZS,
  scoreTone, useToast,
} from "./ui";
import { Bars, Donut, HBar, Spark, Trend } from "./charts";

const methodColor: Record<string, string> = {
  Click: "#00A2E8", Payme: "#00D1B2", Cash: "var(--color-gold-500)",
  Card: "var(--color-lake-500)", Bank: "var(--color-pine-500)", Stripe: "#635BFF",
};

/* ================= Briefing bar ================= */

const priorities = [
  "Grade 21 quizzes in 7A Mathematics — due today 18:00",
  "Call guardians of 3 chronically absent students (8A, 8B, 9A)",
  "3 tuition invoices are 30+ days overdue — 2.79M so'm at stake",
  "Parent–teacher conference Saturday — 12 slots still unbooked",
];

export function BriefingBar() {
  const [i, setI] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const toast = useToast();
  const router = useRouter();
  const { user } = useAuth();
  const firstName = user?.name.split(" ")[0] ?? "there";

  useEffect(() => {
    const a = setInterval(() => setI((x) => (x + 1) % priorities.length), 4500);
    const b = setInterval(() => setNow(new Date()), 1000);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);

  const attn = [
    { label: `${homeworks.filter((h) => h.status === "grading").length} homework sets to grade`, icon: BookOpenCheck, href: "/homework", tone: "text-gold-300" },
    { label: `${overduePayments().length} overdue payments`, icon: Wallet, href: "/payments", tone: "text-coral-300" },
    { label: "8 unread messages", icon: MessageCircle, href: "/chat", tone: "text-lake-300" },
    { label: "3 unread announcements", icon: Megaphone, href: "/announcements", tone: "text-pine-300" },
  ];

  return (
    <Reveal>
      <div className="chalk-bg relative overflow-hidden rounded-2xl border border-pine-800 p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-gold-300 uppercase">
              {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
            <h2 className="font-display mt-1 text-2xl leading-tight font-extrabold tracking-tight sm:text-[28px]">
              Good morning, {firstName} 👋
            </h2>
            <p className="mt-1 text-[13px] text-pine-200">
              {students.length * 12 - 59} students expected · {todayLessons.length} classes today · first bell at 08:00
            </p>
          </div>

          <div className="text-right">
            <p className="font-mono text-3xl font-bold tracking-tight text-white tabular sm:text-4xl">
              {now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
            </p>
            <p className="mt-1 flex items-center justify-end gap-1.5 font-mono text-[10px] tracking-widest text-pine-300 uppercase">
              <Dot className="bg-emerald-400" /> School day in progress
            </p>
          </div>
        </div>

        {/* rotating priority */}
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-white/12 bg-white/6 px-4 py-3">
          <span className="gold-dot flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold-400 text-pine-950">
            <Zap size={15} strokeWidth={2.5} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-gold-300 uppercase">Top priority right now</p>
            <p key={i} className="anim-pop truncate text-[13.5px] font-semibold text-white">{priorities[i]}</p>
          </div>
          <div className="flex items-center gap-1">
            {priorities.map((_, d) => (
              <button key={d} onClick={() => setI(d)} aria-label={`Priority ${d + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${d === i ? "w-5 bg-gold-400" : "w-1.5 bg-white/25 hover:bg-white/50"}`} />
            ))}
          </div>
        </div>

        {/* needs attention + quick actions */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {attn.map((a) => (
            <button key={a.label} onClick={() => router.push(a.href)}
              className="group flex items-center gap-2 rounded-full border border-white/14 bg-white/6 px-3 py-1.5 text-[12px] font-semibold text-pine-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/12">
              <a.icon size={13} className={`transition-transform duration-200 group-hover:scale-125 ${a.tone}`} />
              {a.label}
            </button>
          ))}
          <button onClick={() => toast({ title: "Bell rung across all floors 🔔", tone: "info" })}
            className="ml-auto flex items-center gap-2 rounded-full bg-gold-400 px-4 py-1.5 text-[12px] font-extrabold text-pine-950 transition-all duration-200 hover:scale-105 hover:bg-gold-300 active:scale-95">
            <Sparkles size={13} strokeWidth={2.6} /> Ask AI what to do
          </button>
        </div>
      </div>
    </Reveal>
  );
}

/* ================= Today's schedule ================= */

export function TodaySchedule() {
  return (
    <Card title="Today's Classes" icon={<CalendarDays size={16} />} collapsible
      action={<ViewAll href="/schedule" />}>
      <ol className="relative space-y-1">
        {todayLessons.map((l) => (
          <li key={l.id}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 hover:translate-x-1 ${
              l.status === "live" ? "border border-gold-300 bg-gold-50" : "hover:bg-pine-50"
            }`}>
            <span className="w-11 shrink-0 text-right font-mono text-[11px] font-bold text-ink/55 tabular">{l.time}</span>
            <span className="h-9 w-1 shrink-0 rounded-full" style={{ background: l.subjectColor }} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-[13px] font-bold text-ink">{l.subject}</span>
                <Badge tone="gray">{l.klass}</Badge>
                {l.status === "live" && <Badge tone="amber" dot>LIVE</Badge>}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-ink/50">{l.teacher} · Room {l.room} · {l.end}</span>
            </span>
            {l.status === "done" ? (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pine-100 text-pine-700"><Check size={12} strokeWidth={3} /></span>
            ) : l.status === "live" ? (
              <span className="live-dot h-2.5 w-2.5 rounded-full bg-gold-500" />
            ) : (
              <Clock size={15} className="text-ink/30 transition-colors group-hover:text-pine-600" />
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}

/* ================= Attendance today ================= */

export function AttendanceToday() {
  const t = todayAttendance;
  const total = t.present + t.late + t.absent + t.excused;
  const rate = Math.round(((t.present + t.late) / total) * 100);
  const segs = [
    { label: "Present", value: t.present, color: "var(--color-pine-500)" },
    { label: "Late", value: t.late, color: "var(--color-gold-500)" },
    { label: "Absent", value: t.absent, color: "var(--color-coral-500)" },
    { label: "Excused", value: t.excused, color: "var(--color-lake-500)" },
  ];
  const weekRate = attendanceWeek.map((d) => Math.round((d.present / (d.present + d.absent + d.late + d.excused)) * 100));
  return (
    <Card title="Today's Attendance" icon={<ClipboardCheck size={16} />} collapsible
      action={<ViewAll href="/attendance" />}>
      <div className="flex items-center gap-5">
        <Ring value={rate} size={104} stroke={11}>
          <span className="font-display text-xl font-extrabold text-ink">{rate}%</span>
          <span className="font-mono text-[8.5px] tracking-widest text-ink/40 uppercase">attended</span>
        </Ring>
        <div className="flex-1 space-y-2">
          {segs.map((s, idx) => (
            <div key={s.label} className="group cursor-default">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 font-semibold text-ink/70">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.color }} /> {s.label}
                </span>
                <span className="font-mono font-bold text-ink/75 tabular">{s.value}</span>
              </div>
              <Bar value={(s.value / total) * 100} color={s.color} h={4} className="mt-1" />
              <span className="sr-only">{idx}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-line/70 bg-paper/60 p-3">
        <p className="mb-1 font-mono text-[9px] font-bold tracking-[0.14em] text-ink/40 uppercase">This week · % present</p>
        <Trend data={weekRate} h={70} unit="%" />
      </div>
    </Card>
  );
}

/* ================= AI recommendations ================= */

export function AIRecs() {
  const toast = useToast();
  const [applied, setApplied] = useState<string[]>([]);
  const recs = aiRecommendations.slice(0, 3);
  return (
    <div className="lift relative overflow-hidden rounded-2xl border border-gold-300 bg-gradient-to-br from-gold-50 via-white to-white">
      <div className="flex items-center gap-2.5 border-b border-gold-200/70 px-5 py-3.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold-400 text-pine-950">
          <Sparkles size={14} strokeWidth={2.5} />
        </span>
        <div>
          <h3 className="font-display text-[15px] leading-tight font-bold text-ink">AI Recommendations</h3>
          <p className="font-mono text-[9px] tracking-widest text-gold-700 uppercase">Refreshed 6 min ago</p>
        </div>
        <ViewAll href="/ai" className="ml-auto" />
      </div>
      <div className="divide-y divide-line/60 p-2">
        {recs.map((r) => {
          const done = applied.includes(r.title);
          return (
            <div key={r.title} className="group rounded-xl p-3 transition-colors duration-200 hover:bg-gold-50/80">
              <div className="flex items-center gap-2">
                <Badge tone="amber">{r.tag}</Badge>
                <span className="font-mono text-[9.5px] font-bold text-pine-600">{r.impact}</span>
                <span className="font-mono text-[9.5px] text-ink/35">· {r.effort}</span>
              </div>
              <p className="mt-1.5 text-[13px] leading-snug font-bold text-ink">{r.title}</p>
              <p className="mt-1 text-[11.5px] leading-snug text-ink/55">{r.body}</p>
              <div className="mt-2 flex items-center gap-2">
                {done ? (
                  <span className="anim-pop flex items-center gap-1.5 rounded-lg bg-pine-100 px-2.5 py-1 text-[11px] font-bold text-pine-700">
                    <Check size={12} strokeWidth={3} /> Applied
                  </span>
                ) : (
                  <Btn size="sm" variant="gold"
                    onClick={() => { setApplied((a) => [...a, r.title]); toast({ title: "Action scheduled", desc: r.title, tone: "success" }); }}>
                    Apply
                  </Btn>
                )}
                <span className="font-mono text-[9.5px] text-ink/30">{r.effort}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= Calendar ================= */

const calEvents: Record<number, { title: string; tone: string }[]> = {
  3: [{ title: "Tuition due — October", tone: "var(--color-gold-500)" }],
  12: [{ title: "Olympiad club, 15:00", tone: "var(--color-lake-500)" }],
  15: [{ title: "Pedagogical council", tone: "var(--color-pine-500)" }],
  22: [{ title: "Exam · Math 7A, 09:00", tone: "var(--color-coral-500)" }, { title: "Exam · Physics 9A", tone: "var(--color-coral-500)" }],
  23: [{ title: "Exam · English 6A", tone: "var(--color-coral-500)" }],
  25: [{ title: "Parent–teacher conference", tone: "var(--color-gold-500)" }],
  27: [{ title: "Autumn break starts", tone: "var(--color-lake-500)" }],
};

export function CalendarWidget() {
  const today = new Date();
  const [offset, setOffset] = useState(0);
  const [sel, setSel] = useState(today.getDate());
  const base = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const month = base.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const firstDow = (base.getDay() + 6) % 7; // Mon-first
  const days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstDow }, () => null as null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  const events = offset === 0 ? (calEvents[sel] ?? []) : [];
  return (
    <Card title="Calendar" icon={<CalendarDays size={16} />} collapsible
      action={
        <div className="flex items-center gap-1">
          <button onClick={() => setOffset((o) => o - 1)} className="rounded-lg p-1 text-ink/40 transition-colors hover:bg-pine-50 hover:text-pine-800"><ChevronLeft size={15} /></button>
          <button onClick={() => setOffset((o) => o + 1)} className="rounded-lg p-1 text-ink/40 transition-colors hover:bg-pine-50 hover:text-pine-800"><ChevronRight size={15} /></button>
        </div>
      }>
      <p className="mb-2 text-center font-display text-[13px] font-bold text-ink/80">{month}</p>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <div key={i} className="font-mono text-[9px] font-bold text-ink/35">{d}</div>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const isToday = offset === 0 && d === today.getDate();
          const evs = offset === 0 ? calEvents[d] : undefined;
          return (
            <button key={i} onClick={() => setSel(d)}
              className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-lg font-mono text-[11px] font-semibold transition-all duration-150 ${
                sel === d && offset === 0 ? "bg-pine-900 text-white shadow" : "text-ink/70 hover:bg-pine-50 hover:scale-110"
              } ${isToday ? "ring-2 ring-gold-400" : ""}`}>
              {d}
              {evs && <span className="absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5">
                {evs.slice(0, 2).map((e, j) => <span key={j} className="h-1 w-1 rounded-full" style={{ background: e.tone }} />)}
              </span>}
            </button>
          );
        })}
      </div>
      <div className="mt-3 min-h-12 rounded-xl border border-line/70 bg-paper/60 p-2.5">
        {events.length ? (
          events.map((e) => (
            <p key={e.title} className="flex items-center gap-2 py-0.5 text-[12px] font-semibold text-ink/75">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: e.tone }} /> {e.title}
            </p>
          ))
        ) : (
          <p className="text-center font-mono text-[10px] text-ink/35">No events on {month.split(" ")[0]} {sel}</p>
        )}
      </div>
    </Card>
  );
}

/* ================= Activity timeline ================= */

const actIcon: Record<string, LucideIcon> = {
  grade: Award, payment: Wallet, alert: AlertTriangle, hw: BookOpenCheck,
  user: UserPlus, doc: FileText, leave: CalendarDays, ai: Sparkles,
};
const actTone: Record<string, string> = {
  grade: "bg-lake-100 text-lake-700", payment: "bg-pine-100 text-pine-700",
  alert: "bg-coral-100 text-coral-600", hw: "bg-gold-100 text-gold-700",
  user: "bg-lake-100 text-lake-700", doc: "bg-ink/8 text-ink/60",
  leave: "bg-lake-100 text-lake-700", ai: "bg-gold-100 text-gold-700",
};

export function ActivityTimeline() {
  return (
    <Card title="Recent Activity" icon={<Zap size={16} />} collapsible action={<Badge tone="green" dot>Live</Badge>}>
      <ol className="relative space-y-0.5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px before:bg-line">
        {activity.map((a, i) => {
          const Icon = actIcon[a.icon];
          return (
            <li key={i} className="group relative flex items-start gap-3 rounded-xl py-1.5 pl-0 transition-all duration-200 hover:bg-pine-50 hover:pl-1">
              <span className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white transition-transform duration-200 group-hover:scale-110 ${actTone[a.icon]}`}>
                <Icon size={13} />
              </span>
              <span className="min-w-0 pt-0.5">
                <span className="block text-[12px] leading-snug font-semibold text-ink/80">{a.text}</span>
                <span className="font-mono text-[9.5px] text-ink/35">{a.time}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

/* ================= Performance analytics ================= */

const subjectAvgs = [
  { s: "IT & CS", v: 4.5 }, { s: "English", v: 4.4 }, { s: "Mathematics", v: 4.2 },
  { s: "Chemistry", v: 4.0 }, { s: "History", v: 3.9 }, { s: "Physics", v: 3.8 },
];

export function PerformanceAnalytics() {
  return (
    <Card title="Performance Analytics" icon={<BarChart3 size={16} />} collapsible
      action={<Badge tone="green">▲ 0.2 this term</Badge>}>
      <Trend data={performanceTrend} labels={["S1","S2","S3","S4","S5","S6","S7","S8","S9","Now"]} h={130} />
      <div className="mt-3 space-y-2">
        {subjectAvgs.map((x, i) => (
          <HBar key={x.s} label={x.s} value={x.v} max={5} delay={i * 90}
            color={x.v >= 4.3 ? "var(--color-pine-500)" : x.v >= 4 ? "var(--color-lake-500)" : "var(--color-gold-500)"}
            right={<span>{x.v.toFixed(1)}</span>} />
        ))}
      </div>
    </Card>
  );
}

/* ================= Revenue analytics ================= */

export function RevenueAnalytics() {
  return (
    <Card title="Revenue Analytics" icon={<Wallet size={16} />} collapsible
      action={<Badge tone="green">▲ 6.5% MoM</Badge>}>
      <div className="mb-2 flex items-baseline gap-2">
        <span className="font-display text-2xl font-extrabold tracking-tight text-ink">263M</span>
        <span className="text-xs font-semibold text-ink/45">so'm collected in October</span>
      </div>
      <Bars data={revenueMonthly.map((x) => ({ label: x.m, value: x.v }))} h={120} format={(v) => `${v}M`} />
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        {revenueByMethod.slice(0, 4).map((m, i) => (
          <HBar key={m.label} label={m.label} value={m.value} max={45} color={m.color} delay={i * 80}
            right={<span>{m.value}%</span>} />
        ))}
      </div>
      <p className="mt-3 rounded-lg bg-pine-50 px-3 py-2 font-mono text-[10px] font-semibold text-pine-700">
        Collection rate 91% · best month this year
      </p>
    </Card>
  );
}

/* ================= Upcoming homework ================= */

export function UpcomingHomework() {
  const router = useRouter();
  const items = homeworks.filter((h) => h.status !== "closed").slice(0, 4);
  return (
    <Card title="Upcoming Homework" icon={<BookOpenCheck size={16} />} collapsible action={<ViewAll href="/homework" />}>
      <div className="space-y-1">
        {items.map((h) => (
          <button key={h.id} onClick={() => router.push("/homework")}
            className="group block w-full rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:translate-x-1 hover:bg-pine-50">
            <div className="flex items-center gap-2">
              <span className="truncate text-[12.5px] font-bold text-ink group-hover:text-pine-900">{h.title}</span>
              {h.ai && <Sparkles size={11} className="shrink-0 text-gold-500" />}
            </div>
            <div className="mt-1 flex items-center gap-2 text-[10.5px] text-ink/45">
              <span>{h.subject} · {h.klass}</span>
              <Badge tone={h.dueIn === "overdue" ? "red" : h.dueIn.startsWith("in") ? "amber" : "gray"}>{h.dueIn}</Badge>
              <span className="ml-auto font-mono font-bold text-ink/60 tabular">{h.submitted}/{h.total}</span>
            </div>
            <Bar value={(h.submitted / h.total) * 100} h={4} className="mt-1.5"
              color={h.submitted === h.total ? "var(--color-pine-500)" : "var(--color-lake-500)"} />
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ================= Recent grades ================= */

export function RecentGrades() {
  return (
    <Card title="Recent Grades" icon={<Award size={16} />} collapsible action={<ViewAll href="/grades" />}>
      <div className="space-y-0.5">
        {recentGrades.map((g, i) => (
          <div key={i} className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-all duration-200 hover:bg-pine-50">
            <Avatar name={g.student} size={30} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold text-ink">{g.student}</p>
              <p className="truncate text-[10.5px] text-ink/45">{g.subject} · {g.type} · {g.klass}</p>
            </div>
            <Badge tone={scoreTone(g.score)}>{g.score.toFixed(1)}</Badge>
            <span className="w-14 text-right font-mono text-[9.5px] text-ink/35">{g.time}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ================= At risk / top students ================= */

export function AtRisk() {
  const toast = useToast();
  const list = riskStudents().slice(0, 4);
  return (
    <Card title="Students At Risk" icon={<AlertTriangle size={16} />} collapsible
      action={<Badge tone="red">{riskStudents().length} flagged</Badge>}>
      <div className="space-y-1">
        {list.map((s) => (
          <div key={s.id} className="group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-all duration-200 hover:bg-coral-50/60">
            <Avatar name={s.name} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold text-ink">{s.name} <span className="font-mono text-[9.5px] font-semibold text-ink/35">{s.grade}</span></p>
              <p className="truncate text-[10.5px] text-coral-600">{s.riskReasons[0]}</p>
            </div>
            <RiskMeter value={s.risk} />
            <Btn size="sm" variant="outline" className="opacity-0 transition-opacity group-hover:opacity-100"
              onClick={() => toast({ title: "Intervention plan drafted", desc: `${s.name} — sent to homeroom teacher`, tone: "success" })}>
              Act
            </Btn>
          </div>
        ))}
      </div>
    </Card>
  );
}

const medalColor = ["text-gold-600", "text-ink/50", "text-[#b45309]"];

export function TopStudents() {
  const list = topStudents();
  return (
    <Card title="Top Students" icon={<Award size={16} />} collapsible action={<Badge tone="green">This term</Badge>}>
      <ol className="space-y-0.5">
        {list.map((s, i) => (
          <li key={s.id} className="group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-all duration-200 hover:bg-gold-50">
            <span className={`w-5 text-center font-display text-[15px] font-extrabold ${medalColor[i] ?? "text-ink/30"}`}>{i + 1}</span>
            <Avatar name={s.name} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold text-ink">{s.name}</p>
              <p className="font-mono text-[9.5px] text-ink/40">{s.grade} · attendance {s.attendance}%</p>
            </div>
            <Spark data={s.trend} w={64} h={24} color="var(--color-gold-500)" fill={false} />
            <span className="font-mono text-[12px] font-extrabold text-pine-700 tabular">{s.gpa.toFixed(1)}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/* ================= Latest payments ================= */

export function LatestPayments() {
  return (
    <Card title="Latest Payments" icon={<Wallet size={16} />} collapsible action={<ViewAll href="/payments" />}>
      <div className="space-y-0.5">
        {payments.slice(0, 5).map((p) => (
          <div key={p.id} className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-all duration-200 hover:bg-pine-50">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-extrabold text-white"
              style={{ background: methodColor[p.method] }}>
              {p.method[0]}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold text-ink">{p.student}</p>
              <p className="text-[10.5px] text-ink/45">{p.method} · {p.date}</p>
            </div>
            <span className="font-mono text-[12px] font-bold text-ink tabular">{fmtUZS(p.amount)}</span>
            <Badge tone={p.status === "paid" ? "green" : p.status === "pending" ? "amber" : "red"}>{p.status}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ================= Recent chat ================= */

export function RecentChat() {
  const router = useRouter();
  return (
    <Card title="Recent Chat" icon={<MessageCircle size={16} />} collapsible action={<ViewAll href="/chat" />}>
      <div className="space-y-0.5">
        {chatThreads.slice(0, 4).map((t) => (
          <button key={t.id} onClick={() => router.push("/chat")}
            className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all duration-200 hover:translate-x-1 hover:bg-pine-50">
            <Avatar name={t.name} size={34} online={t.online} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-[12.5px] font-bold text-ink">
                <span className="truncate">{t.name}</span>
                <span className="ml-auto shrink-0 font-mono text-[9px] font-semibold text-ink/35">{t.time}</span>
              </p>
              <p className="truncate text-[11px] text-ink/50">{t.last}</p>
            </div>
            {t.unread > 0 && <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-coral-500 px-1 font-mono text-[9px] font-bold text-white">{t.unread}</span>}
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ================= Unread announcements ================= */

export function UnreadAnnouncements() {
  const router = useRouter();
  return (
    <Card title="Unread Announcements" icon={<Megaphone size={16} />} collapsible action={<ViewAll href="/announcements" />}>
      <div className="space-y-1">
        {announcements.filter((a) => a.unread).map((a) => (
          <button key={a.id} onClick={() => router.push("/announcements")}
            className="group block w-full rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:translate-x-1 hover:bg-pine-50">
            <div className="flex items-center gap-2">
              {a.pinned && <Pin size={11} className="shrink-0 text-gold-600" />}
              <span className="truncate text-[12.5px] font-bold text-ink group-hover:text-pine-900">{a.title}</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-[10.5px] text-ink/45">
              <Badge tone={a.category === "Urgent" || a.priority === "high" ? "red" : a.category === "Fees" ? "amber" : a.category === "Academic" ? "blue" : "gray"}>
                {a.category}
              </Badge>
              <span>{a.author} · {a.date}</span>
              {a.attachments > 0 && <span className="ml-auto flex items-center gap-0.5"><Paperclip size={10} /> {a.attachments}</span>}
            </div>
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ================= Quick actions ================= */

const quickActions: { label: string; sub: string; icon: LucideIcon; href: string; tone: string }[] = [
  { label: "Take attendance", sub: "Quick mark any class", icon: ClipboardCheck, href: "/attendance", tone: "bg-pine-50 text-pine-700 group-hover:bg-pine-600" },
  { label: "New announcement", sub: "Reach parents instantly", icon: Megaphone, href: "/announcements", tone: "bg-gold-50 text-gold-700 group-hover:bg-gold-500" },
  { label: "Assign homework", sub: "Or let AI draft it", icon: BookOpenCheck, href: "/homework", tone: "bg-lake-50 text-lake-700 group-hover:bg-lake-500" },
  { label: "Generate report", sub: "PDF · Excel · CSV", icon: BarChart3, href: "/reports", tone: "bg-coral-50 text-coral-600 group-hover:bg-coral-500" },
  { label: "Message parents", sub: "8 conversations waiting", icon: MessageCircle, href: "/chat", tone: "bg-lake-50 text-lake-700 group-hover:bg-lake-600" },
  { label: "Ask AI Studio", sub: "Plans, summaries, quizzes", icon: Sparkles, href: "/ai", tone: "bg-gold-50 text-gold-700 group-hover:bg-gold-500" },
];

export function QuickActions() {
  const router = useRouter();
  return (
    <Card title="Quick Actions" icon={<Zap size={16} />} collapsible>
      <div className="grid grid-cols-2 gap-2">
        {quickActions.map((q) => (
          <button key={q.label} onClick={() => router.push(q.href)}
            className="group rounded-xl border border-line bg-white p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-pine-300 hover:shadow-[var(--shadow-lift)] active:scale-[0.98]">
            <span className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-300 group-hover:text-white group-hover:scale-110 ${q.tone}`}>
              <q.icon size={15} />
            </span>
            <p className="mt-2 text-[12px] leading-tight font-bold text-ink">{q.label}</p>
            <p className="mt-0.5 text-[10px] text-ink/40">{q.sub}</p>
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ================= small shared bits ================= */

function ViewAll({ href, className = "" }: { href: string; className?: string }) {
  return (
    <Link href={href} className={`group/va flex items-center gap-1 text-[11px] font-bold text-pine-700 transition-colors hover:text-gold-700 ${className}`}>
      View all
      <ArrowRight size={12} className="transition-transform duration-200 group-hover/va:translate-x-1" />
    </Link>
  );
}

/* re-export stat helpers for the page */
export const statData = {
  students: students.length * 12 - 59,
  teachers: teachers.length * 3 + 4,
  classes: classes.length,
  lessonsToday: todayLessons.length,
  fmtInt,
};
