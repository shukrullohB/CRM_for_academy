"use client";
import { useRouter } from "next/navigation";
import {
  ArrowRight, Award, BookOpenCheck, CalendarDays, Clock, HeartPulse,
  Megaphone, MessageCircle, Sparkles, Wallet,
} from "lucide-react";
import {
  announcements, chatThreads, classes, homeworks, payments, students, todayLessons,
} from "@/data/mock";
import { Avatar, Badge, Bar, Btn, Card, Reveal, Ring, fmtUZS, scoreTone } from "./ui";
import { HBar, Heat, Spark } from "./charts";

const me = students.find((s) => s.id === "ST-1042")!;
const myClass = classes.find((c) => c.id === "7A")!;
const myLessons = todayLessons.filter((l) => l.klass === "7A");
const myHw = homeworks.filter((h) => h.klass === "7A" && h.status !== "closed");
const myPayments = payments.filter((p) => p.student === me.name);
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function gradeFor(subIdx: number) {
  return Math.max(2, Math.min(5, me.gpa + ((subIdx * 37 + me.id.charCodeAt(5)) % 11) / 10 - 0.5));
}

const subjects = ["Mathematics", "English", "Physics", "History", "IT & CS"];

function attnColor(v: number) {
  return v >= 95 ? "var(--color-pine-500)" : v >= 85 ? "var(--color-gold-500)" : "var(--color-coral-500)";
}

export default function StudentDashboard() {
  const router = useRouter();
  const weeks = Array.from({ length: 4 }, (_, w) =>
    Array.from({ length: 6 }, (_, d) =>
      Math.max(0, Math.min(100, me.attendance + ((w * 7 + d * 13 + me.id.charCodeAt(4)) % 17) - 8))),
  );
  const unreadChat = chatThreads.reduce((n, t) => n + t.unread, 0);
  const myAnn = announcements.filter(
    (a) => a.audience.includes("Students") || a.audience.includes("Parents"),
  );
  const openHw = myHw.length;
  const feeClear = me.balance === 0;

  return (
    <div className="space-y-5">
      {/* greeting bar */}
      <Reveal>
        <div className="chalk-bg relative overflow-hidden rounded-2xl border border-pine-800 p-5 text-white sm:p-6">
          <div className="absolute -top-20 -right-16 h-56 w-56 rounded-full bg-gold-400/15 blur-2xl" />
          <div className="flex flex-wrap items-center gap-5">
            <Avatar name={me.name} size={52} ring />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-gold-300 uppercase">
                Student portal · Class {me.grade}
              </p>
              <h2 className="font-display mt-1 text-2xl leading-tight font-extrabold tracking-tight">
                Welcome back, {me.name.split(" ")[0]}
              </h2>
              <p className="mt-1 text-[13px] text-pine-200">
                {myLessons.length} class{myLessons.length === 1 ? "" : "es"} today · next:{" "}
                {myClass.subjects[0]} with {myClass.teacher} in Room {myClass.room}
              </p>
            </div>
            <button
              onClick={() => router.push("/ai")}
              className="flex items-center gap-2 rounded-xl bg-gold-400 px-4 py-2 text-[12.5px] font-extrabold text-pine-950 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-300 hover:shadow-[0_8px_20px_-8px_rgb(247_155_17/0.9)] active:scale-95"
            >
              <Sparkles size={14} strokeWidth={2.5} /> Ask AI
            </button>
          </div>
        </div>
      </Reveal>

      {/* headline stats */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { l: "My GPA", v: me.gpa.toFixed(1), c: "text-pine-700", hint: "8-term average" },
          { l: "Attendance", v: `${me.attendance}%`, c: "text-lake-600", hint: "30/31 days present" },
          { l: "Homework to do", v: `${openHw}`, c: "text-gold-700", hint: openHw ? "First due today 18:00" : "All caught up" },
          { l: "Fee status", v: feeClear ? "Clear" : fmtUZS(me.balance), c: feeClear ? "text-pine-700" : "text-coral-600", hint: feeClear ? "Next payment Nov 3" : "Balance outstanding" },
        ].map((x, i) => (
          <Reveal key={x.l} delay={i * 60}>
            <button
              onClick={() => {}}
              title={x.hint}
              className="group lift relative w-full overflow-hidden rounded-2xl border border-line bg-white p-4 text-left"
            >
              <span className={`font-display block text-[26px] leading-none font-extrabold tracking-tight tabular ${x.c}`}>
                {x.v}
              </span>
              <span className="mt-1.5 block text-xs font-medium text-ink/50">{x.l}</span>
            </button>
          </Reveal>
        ))}
      </div>

      {/* row: schedule / attendance / class */}
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Reveal delay={40}>
          <Card title="My Day" icon={<CalendarDays size={16} />} collapsible
            action={
              <button onClick={() => router.push("/schedule")} className="flex items-center gap-1 text-[11px] font-bold text-lake-600 hover:underline">
                Full week <ArrowRight size={11} />
              </button>
            }>
            <ol className="relative space-y-1">
              {myLessons.map((l) => (
                <li key={l.id} className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 hover:translate-x-1 ${
                  l.status === "live" ? "border border-gold-300 bg-gold-50" : "hover:bg-pine-50"}`}>
                  <span className="w-11 shrink-0 text-right font-mono text-[11px] font-bold text-ink/55 tabular">{l.time}</span>
                  <span className="h-9 w-1 shrink-0 rounded-full" style={{ background: l.subjectColor }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-bold text-ink">{l.subject}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-ink/50">{l.teacher} · Room {l.room} · {l.end}</span>
                  </span>
                  {l.status === "done" ? (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pine-100 text-pine-700">✓</span>
                  ) : l.status === "live" ? (
                    <Badge tone="amber" dot>LIVE</Badge>
                  ) : (
                    <Clock size={15} className="text-ink/30" />
                  )}
                </li>
              ))}
              {myLessons.length === 0 && (
                <li className="rounded-xl border border-line px-3 py-4 text-center font-mono text-[11px] text-ink/40">
                  No classes today — enjoy your day
                </li>
              )}
            </ol>
            <div className="mt-3 rounded-xl border border-line/70 bg-paper/60 p-3">
              <p className="mb-1.5 font-mono text-[9px] font-bold tracking-[0.14em] text-ink/40 uppercase">My class · {myClass.id}</p>
              <div className="flex flex-wrap gap-1.5">
                {myClass.subjects.map((s) => (
                  <span key={s} className="rounded-lg border border-line bg-white px-2 py-0.5 text-[10.5px] font-bold text-ink/60">{s}</span>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-ink/50">Homeroom: <span className="font-bold text-ink/75">{myClass.teacher}</span> · Room {myClass.room}</p>
            </div>
          </Card>
        </Reveal>

        <Reveal delay={100}>
          <Card title="My Attendance" icon={<HeartPulse size={16} />} collapsible
            action={<Badge tone="green" dot>{me.attendance}% this month</Badge>}>
            <div className="flex items-center gap-5">
              <Ring value={me.attendance} color="var(--color-lake-500)" size={104}>
                <span className="font-display text-xl font-extrabold text-ink">{me.attendance}%</span>
                <span className="font-mono text-[8px] tracking-widest text-ink/40 uppercase">present</span>
              </Ring>
              <div className="flex-1 space-y-2">
                {[
                  { l: "Present", v: 30, c: "var(--color-pine-500)" },
                  { l: "Late", v: 1, c: "var(--color-gold-500)" },
                  { l: "Absent", v: 0, c: "var(--color-coral-500)" },
                ].map((x) => (
                  <div key={x.l} className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="text-ink/60">{x.l}</span>
                    <Bar value={x.v} h={5} color={x.c} className="flex-1" />
                    <span className="w-6 text-right font-mono font-bold text-ink/70">{x.v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <Heat rows={weeks} rowLabels={["W1", "W2", "W3", "W4"]} colLabels={week} colorFor={attnColor} />
              <p className="mt-2 font-mono text-[9.5px] text-ink/40">Last 4 weeks · target ≥ 95%</p>
            </div>
          </Card>
        </Reveal>

        <Reveal delay={160}>
          <Card title="My Grades" icon={<Award size={16} />} collapsible
            action={
              <button onClick={() => router.push("/grades")} className="flex items-center gap-1 text-[11px] font-bold text-lake-600 hover:underline">
                Details <ArrowRight size={11} />
              </button>
            }>
            <div className="mb-3 flex items-center gap-3 rounded-xl border border-line p-3">
              <Spark data={me.trend} w={130} h={40} color="var(--color-pine-500)" />
              <div>
                <p className="text-[12px] font-bold text-ink">8-term trend</p>
                <p className="text-[11px] text-ink/50">{me.trend[7] >= me.trend[0] ? "Improving" : "Declining"} · {me.trend[0].toFixed(1)} → {me.trend[7].toFixed(1)}</p>
              </div>
            </div>
            <div className="space-y-2">
              {subjects.map((s, i) => {
                const score = gradeFor(i);
                return (
                  <HBar key={s} label={s} value={score} max={5} delay={i * 80}
                    color={score >= 4 ? "var(--color-pine-500)" : score >= 3 ? "var(--color-gold-500)" : "var(--color-coral-500)"}
                    right={<Badge tone={scoreTone(score)}>{score.toFixed(1)}</Badge>} />
                );
              })}
            </div>
          </Card>
        </Reveal>
      </div>

      {/* row: homework / fees / chat */}
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Reveal delay={40}>
          <Card title="My Homework" icon={<BookOpenCheck size={16} />} collapsible
            action={
              <button onClick={() => router.push("/homework")} className="flex items-center gap-1 text-[11px] font-bold text-lake-600 hover:underline">
                All <ArrowRight size={11} />
              </button>
            }>
            <div className="space-y-1">
              {myHw.map((h) => (
                <button key={h.id} onClick={() => router.push("/homework")}
                  className="group block w-full rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:translate-x-1 hover:bg-pine-50">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[12.5px] font-bold text-ink">{h.title}</span>
                    {h.ai && <Sparkles size={11} className="shrink-0 text-gold-500" />}
                    <Badge tone={h.dueIn === "overdue" ? "red" : h.dueIn.startsWith("in") ? "amber" : "gray"}>{h.dueIn}</Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[10.5px] text-ink/45">
                    <span>{h.subject} · {h.teacher}</span>
                    <span className="ml-auto font-mono font-bold text-ink/60 tabular">{h.submitted}/{h.total} submitted</span>
                  </div>
                  <Bar value={(h.submitted / h.total) * 100} h={4} className="mt-1.5" color="var(--color-lake-500)" />
                </button>
              ))}
              {myHw.length === 0 && (
                <p className="rounded-xl border border-line px-3 py-4 text-center font-mono text-[11px] text-ink/40">No open homework</p>
              )}
            </div>
          </Card>
        </Reveal>

        <Reveal delay={100}>
          <Card title="My Fees" icon={<Wallet size={16} />} collapsible
            action={<Badge tone={feeClear ? "green" : "red"}>{feeClear ? "All clear" : "Due now"}</Badge>}>
            <div className="mb-3 flex items-center gap-4 rounded-xl border border-line bg-paper/60 p-3">
              <Ring value={feeClear ? 100 : 62} color={feeClear ? "var(--color-pine-500)" : "var(--color-coral-500)"} size={72} stroke={7}>
                <span className="font-display text-sm font-extrabold text-ink">{feeClear ? 100 : 62}%</span>
              </Ring>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-ink">{feeClear ? "Fully paid" : "Balance outstanding"}</p>
                <p className="mt-0.5 text-[11.5px] text-ink/55">
                  {feeClear ? "No overdue amounts on your account." : `${fmtUZS(me.balance)} overdue — talk to the finance office.`}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              {myPayments.map((p) => (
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
              ))}
              {myPayments.length === 0 && (
                <p className="rounded-xl border border-line px-3 py-4 text-center font-mono text-[11px] text-ink/40">No payments on record</p>
              )}
            </div>
          </Card>
        </Reveal>

        <Reveal delay={160}>
          <Card title="Messages" icon={<MessageCircle size={16} />} collapsible
            action={<Badge tone="red">{unreadChat} unread</Badge>}>
            <div className="space-y-1">
              {chatThreads.slice(0, 3).map((t) => (
                <button key={t.id} onClick={() => router.push("/chat")}
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:translate-x-1 hover:bg-pine-50">
                  <Avatar name={t.name} size={34} online={t.online} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[12.5px] font-bold text-ink">{t.name}</span>
                      {t.type === "group" && <Badge tone="gray">group</Badge>}
                    </span>
                    <span className="block truncate text-[11px] text-ink/50">{t.last}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-mono text-[9.5px] text-ink/35">{t.time}</span>
                    {t.unread ? (
                      <span className="mt-1 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-coral-500 px-1 font-mono text-[9px] font-bold text-white">{t.unread}</span>
                    ) : null}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </Reveal>
      </div>

      {/* row: announcements / quick actions */}
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Reveal delay={40}>
          <Card title="Announcements" icon={<Megaphone size={16} />} collapsible
            action={<Badge tone="amber">{myAnn.filter((a) => a.unread).length} new</Badge>}>
            <div className="space-y-1">
              {myAnn.slice(0, 3).map((a) => (
                <button key={a.id} onClick={() => router.push("/announcements")}
                  className="group block w-full rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:translate-x-1 hover:bg-pine-50">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[12.5px] font-bold text-ink">{a.title}</span>
                    <Badge tone={a.category === "Urgent" ? "red" : a.category === "Event" ? "amber" : "gray"}>{a.category}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[11px] text-ink/50">{a.body}</p>
                  <span className="mt-1 block font-mono text-[9.5px] text-ink/35">{a.author} · {a.date}</span>
                </button>
              ))}
            </div>
          </Card>
        </Reveal>

        <Reveal delay={100} className="lg:col-span-2 xl:col-span-2">
          <div className="lift relative overflow-hidden rounded-2xl border border-gold-300 bg-gradient-to-br from-gold-50 via-white to-white p-5">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400 text-pine-950 shadow-[0_6px_20px_-6px_rgb(247_155_17/0.8)]">
                <Sparkles size={20} strokeWidth={2.4} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-[16px] font-extrabold tracking-tight text-ink">Your AI study buddy</h3>
                <p className="mt-0.5 text-[12.5px] leading-snug text-ink/55">
                  Based on your term trend, Mathematics and Physics are your two strongest subjects —{" "}
                  <span className="font-bold text-ink/75">keep the momentum</span>. Want a revision plan for History before the term test?
                </p>
              </div>
              <Btn onClick={() => router.push("/ai")} icon={Sparkles}>Open AI Studio</Btn>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
