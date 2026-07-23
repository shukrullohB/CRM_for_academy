"use client";
import { useEffect, useRef, useState } from "react";
import {
  Brain, CalendarClock, Check, ListChecks, Send, ShieldAlert, Sparkles, Zap,
} from "lucide-react";
import {
  overduePayments, riskStudents, students, todayAttendance,
} from "@/data/mock";
import { Avatar, Badge, Bar, Btn, PageHead, Reveal, RiskMeter, Toggle, fmtUZS, useToast } from "@/components/ui";
import { useAuth } from "@/lib/auth-client";

interface AiMsg { role: "me" | "ai"; text: string; streaming?: boolean; action?: string }

const quickPrompts = [
  "Who is at risk this week?",
  "Summarize today's attendance",
  "Draft an announcement for Saturday's parent conference",
  "Create a 3-question quiz on fractions for 7A",
  "Which invoices are overdue?",
];

function buildAnswer(q: string): { text: string; action?: string } {
  const s = q.toLowerCase();
  const risks = riskStudents();
  const t = todayAttendance;
  const total = t.present + t.late + t.absent + t.excused;

  if (s.includes("risk") || s.includes("at-risk")) {
    const top = risks.slice(0, 3);
    return {
      action: "Create intervention plans",
      text:
        `Right now ${risks.length} students are above the risk threshold.\n\n` +
        top.map((r, i) =>
          `${i + 1}. ${r.name} (${r.grade}) — risk ${r.risk}/100. ${r.riskReasons.join("; ")}. Attendance ${r.attendance}%, GPA ${r.gpa.toFixed(1)}.`
        ).join("\n") +
        `\n\nRecommended: guardian calls for Farrukh E. and Timur G. this week, plus 2 remedial Math sessions for 8A. Historically this cuts their risk score by ~25 points within a term.`,
    };
  }
  if (s.includes("attendance")) {
    return {
      action: "Open attendance sheet",
      text:
        `Today's picture: ${t.present}/${total} present (${Math.round(((t.present + t.late) / total) * 100)}%), ${t.late} late, ${t.absent} absent, ${t.excused} excused.\n\n` +
        `• 8B is the weak spot — 89% this week, Monday absences 3 weeks in a row.\n` +
        `• 5B leads the school at 97%.\n` +
        `• Flu-season pattern: excused notes are up 40% vs September.\n\n` +
        `Suggestion: send a gentle reminder to 8B guardians tonight; last time this recovered 4 of 6 absentees by Wednesday.`,
    };
  }
  if (s.includes("announcement") || s.includes("parent")) {
    return {
      action: "Publish draft",
      text:
        `Here's a draft you can publish in one click:\n\n` +
        `"Dear parents! We invite you to the parent–teacher conference on Saturday, October 25, 09:00–13:00. Homeroom teachers will share term progress, and subject teachers are available for individual consultations. Book your 15-minute slot in the Maktab OS app from Wednesday. Warmly, Maktab-42 administration."\n\n` +
        `Audience: Parents · Priority: high · Attach: schedule.pdf. Estimated reach: 283 families.`,
    };
  }
  if (s.includes("quiz") || s.includes("fraction") || s.includes("question")) {
    return {
      action: "Assign to 7A",
      text:
        `Fractions quiz for 7A — Core difficulty, ~15 minutes:\n\n` +
        `1. Simplify 18/24 and explain the step you used.\n` +
        `2. Calculate 3/4 + 5/6. Show a common denominator.\n` +
        `3. A pizza is cut into 12 slices. Aziz eats 3/12 and Dilnoza eats 1/4. Who ate more — or is it equal? Prove it.\n\n` +
        `Bonus (+0.5): find a fraction between 1/3 and 1/2.\n` +
        `Answer key is ready for the gradebook. Shall I schedule it for Thursday?`,
    };
  }
  if (s.includes("invoice") || s.includes("overdue") || s.includes("fee") || s.includes("payment")) {
    const od = overduePayments();
    return {
      action: "Send payment reminders",
      text:
        `${od.length} invoices are overdue, totalling ${fmtUZS(od.reduce((n, p) => n + p.amount, 0))}:\n\n` +
        od.map((p) => `• ${p.invoice} — ${p.student} (${p.klass}) · ${fmtUZS(p.amount)} · due ${p.date.replace("Due ", "")}`).join("\n") +
        `\n\nGuardians of Farrukh E. and Islom B. haven't responded to 2 reminders — I suggest a personal call. Jasur T.'s family usually pays within 2 days of a Click deep-link.`,
    };
  }
  return {
    text:
      `Here's your school at a glance:\n\n` +
      `• ${students.length * 12 - 59} students across 12 sections; attendance steady at 87–92%.\n` +
      `• Average grade is 4.1 and climbing — IT & CS (4.5) is your strongest subject.\n` +
      `• October revenue hit 263M so'm (+6.5%), collection rate 91%.\n` +
      `• ${riskStudents().length} students flagged at risk; 3 invoices overdue.\n\n` +
      `The single highest-impact move today: approve the remedial Math plan for 8A (≈2 hours of setup, helps 6 students). Want me to prepare it?`,
  };
}

export default function AiPage() {
  const toast = useToast();
  const { user } = useAuth();
  const [messages, setMessages] = useState<AiMsg[]>([
    {
      role: "ai",
      text: `Good morning! I've analysed overnight data — attendance, grades, fees and 34 messages. Ask me anything, or pick a quick prompt below.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const ask = (q: string) => {
    if (busy || !q.trim()) return;
    const question = q.trim();
    setInput("");
    setMessages((m) => [...m, { role: "me", text: question }]);
    setThinking(true);
    setBusy(true);

    setTimeout(() => {
      setThinking(false);
      const { text, action } = buildAnswer(question);
      setMessages((m) => [...m, { role: "ai", text: "", streaming: true, action }]);
      let i = 0;
      timerRef.current = setInterval(() => {
        i += 3;
        const slice = text.slice(0, i);
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { ...copy[copy.length - 1], text: slice, streaming: i < text.length };
          return copy;
        });
        if (i >= text.length) {
          if (timerRef.current) clearInterval(timerRef.current);
          setBusy(false);
        }
      }, 12);
    }, 900);
  };

  const [autos, setAutos] = useState([
    { name: "Weekly attendance digest to guardians", on: true },
    { name: "Auto fee reminders every Tuesday 09:00", on: true },
    { name: "Homework deadline nudges", on: true },
    { name: "Risk score re-scoring every night", on: true },
    { name: "Draft Monday briefing for me", on: false },
  ]);

  return (
    <>
      <PageHead
        title="AI Studio"
        sub="Your copilot for attendance, grades, finance and family communication — trained on your school's data"
        actions={<Badge tone="amber" dot>Maktab AI · connected to live data</Badge>}
      />

      {/* mini stats */}
      <div className="anim-rise mb-5 grid grid-cols-3 gap-3">
        {[
          { l: "Questions answered", v: "1,284", icon: Brain, tone: "bg-gold-50 text-gold-700" },
          { l: "Staff hours saved · Oct", v: "46 h", icon: Zap, tone: "bg-pine-50 text-pine-700" },
          { l: "Recommendation accuracy", v: "96%", icon: Check, tone: "bg-lake-50 text-lake-700" },
        ].map((x) => (
          <div key={x.l} className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${x.tone}`}><x.icon size={17} /></span>
            <div className="min-w-0">
              <p className="font-display text-lg leading-tight font-extrabold text-ink">{x.v}</p>
              <p className="truncate text-[10.5px] text-ink/45">{x.l}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-5">
        {/* ============ assistant ============ */}
        <Reveal className="xl:col-span-3">
          <div className="flex flex-col overflow-hidden rounded-2xl border border-gold-300 bg-white shadow-sm">
            <div className="chalk-bg flex items-center gap-3 px-5 py-3.5 text-white">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400 text-pine-950">
                <Sparkles size={16} />
                <span className="gold-dot absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              <div className="flex-1">
                <p className="font-display text-[15px] font-extrabold">Maktab AI Assistant</p>
                <p className="font-mono text-[9px] tracking-widest text-pine-300 uppercase">Answers with your live school data</p>
              </div>
              <Badge tone="green" dot>online</Badge>
            </div>

            {/* messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-paper/50 p-4" style={{ minHeight: 380, maxHeight: 460 }}>
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-2.5 ${m.role === "me" ? "justify-end" : "justify-start"}`}>
                  {m.role === "ai" && (
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gold-400 text-pine-950">
                      <Sparkles size={13} />
                    </span>
                  )}
                  <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed whitespace-pre-wrap shadow-sm transition-shadow hover:shadow-md ${
                    m.role === "me"
                      ? "rounded-br-md bg-pine-900 text-white"
                      : "rounded-bl-md border border-line bg-white text-ink/85"
                  }`}>
                    {m.text}
                    {m.streaming && <span className="ai-cursor ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 bg-gold-500" />}
                    {!m.streaming && m.role === "ai" && m.action && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-line/70 pt-2.5">
                        <Btn size="sm" variant="gold" icon={Check}
                          onClick={() => toast({ title: "Done — executed by Maktab AI", desc: m.action, tone: "success" })}>
                          {m.action}
                        </Btn>
                        <Btn size="sm" variant="ghost" onClick={() => toast({ title: "Copied to clipboard", tone: "info" })}>Copy</Btn>
                      </div>
                    )}
                  </div>
                  {m.role === "me" && <Avatar name={user?.name ?? "You"} size={28} className="mt-1" />}
                </div>
              ))}
              {thinking && (
                <div className="flex gap-2.5">
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gold-400 text-pine-950"><Sparkles size={13} /></span>
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3.5 shadow-sm">
                    <span className="shimmer h-3 w-24 rounded-full" />
                    <span className="font-mono text-[10px] text-ink/40">analysing school data…</span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* quick prompts */}
            <div className="flex flex-wrap gap-1.5 border-t border-line bg-white px-4 pt-3">
              {quickPrompts.map((p) => (
                <button key={p} onClick={() => ask(p)} disabled={busy}
                  className="rounded-full border border-gold-300 bg-gold-50 px-3 py-1.5 text-[11px] font-bold text-gold-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-100 hover:shadow-sm active:scale-95 disabled:opacity-50">
                  {p}
                </button>
              ))}
            </div>

            {/* input */}
            <div className="flex items-center gap-2 p-3.5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask(input)}
                placeholder="Ask about students, grades, fees, timetables…"
                className="h-10.5 flex-1 rounded-xl border border-line bg-paper/40 px-4 text-[13.5px] outline-none transition-all focus:border-gold-400 focus:bg-white focus:ring-4 focus:ring-gold-100"
              />
              <button onClick={() => ask(input)} disabled={busy || !input.trim()}
                className="flex h-10.5 w-10.5 items-center justify-center rounded-xl bg-gold-400 text-pine-950 transition-all duration-200 hover:scale-105 hover:bg-gold-300 hover:shadow-[0_8px_20px_-8px_rgb(247_155_17/0.9)] active:scale-90 disabled:opacity-40 disabled:hover:scale-100">
                <Send size={16} />
              </button>
            </div>
          </div>
        </Reveal>

        {/* ============ right column ============ */}
        <div className="space-y-4 xl:col-span-2">
          {/* risk radar */}
          <Reveal delay={60}>
            <div className="rounded-2xl border border-coral-200 bg-white">
              <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
                <ShieldAlert size={16} className="text-coral-500" />
                <h3 className="font-display text-[15px] font-bold text-ink">Risk Radar</h3>
                <Badge tone="red" dot>{riskStudents().length} live</Badge>
                <span className="ml-auto font-mono text-[9px] tracking-widest text-ink/35 uppercase">rescored 02:00</span>
              </div>
              <div className="space-y-1 p-3">
                {riskStudents().slice(0, 5).map((s) => (
                  <div key={s.id} className="group flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-coral-50/60">
                    <Avatar name={s.name} size={28} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-bold text-ink">{s.name} <span className="font-mono text-[9px] text-ink/35">{s.grade}</span></p>
                      <div className="mt-0.5 flex flex-wrap gap-1">
                        {s.riskReasons.slice(0, 1).map((r) => (
                          <span key={r} className="truncate rounded bg-coral-50 px-1.5 py-px text-[9px] font-bold text-coral-600">{r}</span>
                        ))}
                      </div>
                    </div>
                    <RiskMeter value={s.risk} />
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* morning brief */}
          <Reveal delay={110}>
            <div className="rounded-2xl border border-line bg-white p-5">
              <div className="mb-3 flex items-center gap-2">
                <ListChecks size={16} className="text-pine-600" />
                <h3 className="font-display text-[15px] font-bold text-ink">Today's Brief</h3>
                <span className="ml-auto font-mono text-[9px] tracking-widest text-ink/35 uppercase">auto-written 07:30</span>
              </div>
              <ul className="space-y-2">
                {[
                  ["pine", "Attendance trending +1.2% week-over-week — 5B leads at 97%."],
                  ["gold", "21 quizzes from 7A await grading before 18:00."],
                  ["coral", "3 guardians unresponsive about overdue fees (2.79M so'm)."],
                  ["lake", "Olympiad club enrolment doubled after Monday's assembly."],
                ].map(([tone, txt], i) => (
                  <li key={i} className="flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-paper/70">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      tone === "pine" ? "bg-pine-500" : tone === "gold" ? "bg-gold-500" : tone === "coral" ? "bg-coral-500" : "bg-lake-500"
                    }`} />
                    <span className="text-[12.5px] leading-snug text-ink/70">{txt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* automations */}
          <Reveal delay={160}>
            <div className="rounded-2xl border border-line bg-white p-5">
              <div className="mb-3 flex items-center gap-2">
                <CalendarClock size={16} className="text-gold-600" />
                <h3 className="font-display text-[15px] font-bold text-ink">Automations</h3>
                <Badge tone="amber">{autos.filter((a) => a.on).length} running</Badge>
              </div>
              <div className="space-y-2.5">
                {autos.map((a, i) => (
                  <div key={a.name} className="flex items-center justify-between gap-3 rounded-xl border border-line/70 p-2.5 transition-colors hover:border-pine-300">
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-bold text-ink/80">{a.name}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Bar value={a.on ? 100 : 8} h={3} className="w-16" color={a.on ? "var(--color-pine-500)" : "var(--color-ink)"} />
                        <span className="font-mono text-[8.5px] text-ink/35">{a.on ? "active" : "paused"}</span>
                      </div>
                    </div>
                    <Toggle on={a.on} onChange={() => {
                      setAutos((l) => l.map((x, j) => (j === i ? { ...x, on: !x.on } : x)));
                      toast({ title: a.on ? "Automation paused" : "Automation enabled", desc: a.name, tone: a.on ? "warn" : "success" });
                    }} />
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </>
  );
}
