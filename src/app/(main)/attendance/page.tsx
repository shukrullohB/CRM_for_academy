"use client";
import { useMemo, useState } from "react";
import {
  Check, ChevronLeft, ChevronRight, ClipboardCheck, Download, Stethoscope,
  Thermometer, TrendingDown, TrendingUp, X, Clock,
} from "lucide-react";
import { attendanceWeek, classes, students } from "@/data/mock";
import type { AttStatus } from "@/data/mock";
import { Avatar, Badge, Btn, Chip, PageHead, Reveal, Ring, Tabs, downloadCSV, useToast } from "@/components/ui";
import { Bars, Donut, Heat, Trend } from "@/components/charts";

const statusMeta: Record<AttStatus, { label: string; icon: typeof Check; on: string; color: string }> = {
  present: { label: "Present", icon: Check, on: "bg-pine-600 text-white border-pine-600", color: "var(--color-pine-500)" },
  absent: { label: "Absent", icon: X, on: "bg-coral-500 text-white border-coral-500", color: "var(--color-coral-500)" },
  late: { label: "Late", icon: Clock, on: "bg-gold-500 text-ink border-gold-500", color: "var(--color-gold-500)" },
  excused: { label: "Excused", icon: Thermometer, on: "bg-lake-500 text-white border-lake-500", color: "var(--color-lake-500)" },
};

function initialStatus(s: (typeof students)[number]): AttStatus {
  if (s.attendance < 82) return "absent";
  if (s.risk > 60) return "late";
  if (s.id.charCodeAt(6) % 9 === 0) return "excused";
  return "present";
}

export default function AttendancePage() {
  const toast = useToast();
  const [klass, setKlass] = useState("7A");
  const [tab, setTab] = useState("daily");
  const [dayOffset, setDayOffset] = useState(0);
  const [marks, setMarks] = useState<Record<string, AttStatus>>(() =>
    Object.fromEntries(students.map((s) => [s.id, initialStatus(s)])),
  );

  const roster = useMemo(() => students.filter((s) => s.grade === klass), [klass]);
  const counts = useMemo(() => {
    const c: Record<AttStatus, number> = { present: 0, absent: 0, late: 0, excused: 0 };
    roster.forEach((s) => c[marks[s.id]]++);
    return c;
  }, [roster, marks]);
  const total = roster.length || 1;
  const rate = Math.round(((counts.present + counts.late) / total) * 100);

  const mark = (id: string, st: AttStatus) => setMarks((m) => ({ ...m, [id]: st }));
  const markAll = (st: AttStatus) => {
    setMarks((m) => {
      const n = { ...m };
      roster.forEach((s) => { n[s.id] = st; });
      return n;
    });
    toast({ title: `Bulk mark: ${statusMeta[st].label}`, desc: `${roster.length} students in ${klass}`, tone: "success" });
  };

  const weekRate = attendanceWeek.map((d) => Math.round((d.present / (d.present + d.absent + d.late + d.excused)) * 100));
  const bestClass = [...classes].sort((a, b) => b.attendance - a.attendance)[0];
  const worstClass = [...classes].sort((a, b) => a.attendance - b.attendance)[0];

  const monthHeat = useMemo(
    () => classes.slice(0, 8).map((c) => Array.from({ length: 6 }, (_, w) => Math.max(55, Math.min(100, c.attendance + ((w * 11 + c.grade * 3) % 9) - 4)))),
    [],
  );

  return (
    <>
      <PageHead
        title="Attendance"
        sub="Quick mark, bulk actions and trend analytics for the whole school"
        actions={
          <>
            <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-1">
              <button onClick={() => setDayOffset((d) => d - 1)} className="rounded-lg p-1.5 text-ink/45 transition-colors hover:bg-pine-50 hover:text-pine-800"><ChevronLeft size={15} /></button>
              <span className="px-2 font-mono text-[11.5px] font-bold text-ink/70 tabular">
                {new Date(Date.now() + dayOffset * 864e5).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
              </span>
              <button onClick={() => setDayOffset((d) => Math.min(0, d + 1))} className="rounded-lg p-1.5 text-ink/45 transition-colors hover:bg-pine-50 hover:text-pine-800"><ChevronRight size={15} /></button>
            </div>
            <Btn icon={Download} onClick={() => {
              downloadCSV(`attendance-${klass}.csv`, [
                ["Student", "Class", "Status"],
                ...roster.map((s) => [s.name, s.grade, marks[s.id]]),
              ]);
              toast({ title: "Attendance sheet exported", tone: "success" });
            }}>Export</Btn>
            <Btn variant="primary" icon={ClipboardCheck} onClick={() => toast({ title: `Attendance saved for ${klass}`, desc: `${counts.present} present · ${counts.late} late · ${counts.absent} absent`, tone: "success" })}>
              Save Sheet
            </Btn>
          </>
        }
      />

      {/* stat strip */}
      <div className="anim-rise mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "School-wide today", v: "87%", d: "▲ 1.2%", up: true, icon: ClipboardCheck, tone: "text-pine-700 bg-pine-50" },
          { l: "Best attendance", v: `${bestClass.id} · ${bestClass.attendance}%`, d: "7-day streak", up: true, icon: TrendingUp, tone: "text-gold-700 bg-gold-50" },
          { l: "Needs attention", v: `${worstClass.id} · ${worstClass.attendance}%`, d: "▼ 2.1%", up: false, icon: TrendingDown, tone: "text-coral-600 bg-coral-50" },
          { l: "Excused this week", v: "39", d: "flu season", up: false, icon: Stethoscope, tone: "text-lake-600 bg-lake-50" },
        ].map((x, i) => (
          <div key={x.l} className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${x.tone}`}><x.icon size={17} /></span>
            <div className="min-w-0">
              <p className="truncate font-display text-[16px] font-extrabold text-ink">{x.v}</p>
              <p className="truncate text-[10.5px] text-ink/45">{x.l} · <span className={x.up ? "font-bold text-pine-600" : "font-bold text-coral-500"}>{x.d}</span></p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-5">
        {/* quick attendance roster */}
        <Reveal className="xl:col-span-3">
          <div className="rounded-2xl border border-line bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3.5">
              <h3 className="font-display text-[15px] font-bold text-ink">Quick Attendance</h3>
              <div className="flex flex-wrap gap-1.5">
                {classes.map((c) => (
                  <Chip key={c.id} active={klass === c.id} onClick={() => setKlass(c.id)}>{c.id}</Chip>
                ))}
              </div>
              <div className="ml-auto flex gap-1.5">
                <Btn size="sm" variant="primary" icon={Check} onClick={() => markAll("present")}>All present</Btn>
              </div>
            </div>

            {/* live summary */}
            <div className="flex flex-wrap items-center gap-3 border-b border-line/70 bg-paper/50 px-5 py-3">
              <Ring value={rate} size={58} stroke={6}>
                <span className="font-mono text-[10px] font-extrabold text-ink">{rate}%</span>
              </Ring>
              {(Object.keys(statusMeta) as AttStatus[]).map((st) => {
                const M = statusMeta[st];
                return (
                  <button key={st} onClick={() => markAll(st)}
                    className="group flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 transition-all hover:-translate-y-0.5 hover:shadow-sm">
                    <span className="h-2 w-2 rounded-full" style={{ background: M.color }} />
                    <span className="text-[11px] font-bold text-ink/65 group-hover:text-ink">{M.label}</span>
                    <span className="font-mono text-[11px] font-extrabold text-ink tabular">{counts[st]}</span>
                  </button>
                );
              })}
            </div>

            <div className="divide-y divide-line/60">
              {roster.map((s) => {
                const cur = marks[s.id];
                return (
                  <div key={s.id} className="flex items-center gap-3 px-5 py-2.5 transition-colors hover:bg-pine-50/60">
                    <Avatar name={s.name} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-ink">{s.name}</p>
                      <p className="font-mono text-[9.5px] text-ink/35">{s.id} · {s.attendance}% term</p>
                    </div>
                    {s.risk >= 60 && <Badge tone="red">risk</Badge>}
                    <div className="flex gap-1">
                      {(Object.keys(statusMeta) as AttStatus[]).map((st) => {
                        const M = statusMeta[st];
                        const Icon = M.icon;
                        const active = cur === st;
                        return (
                          <button key={st} onClick={() => mark(s.id, st)} title={M.label}
                            className={`flex h-7.5 w-7.5 items-center justify-center rounded-lg border transition-all duration-150 active:scale-90 ${
                              active ? M.on : "border-line bg-white text-ink/30 hover:border-ink/25 hover:text-ink/60 hover:scale-110"
                            }`}>
                            <Icon size={13} strokeWidth={2.6} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {roster.length === 0 && <p className="px-5 py-8 text-center text-xs text-ink/40">No students synced for this section yet.</p>}
            </div>
          </div>
        </Reveal>

        {/* analytics column */}
        <div className="space-y-4 xl:col-span-2">
          <Reveal delay={80}>
            <div className="rounded-2xl border border-line bg-white">
              <div className="border-b border-line px-5 py-3">
                <Tabs active={tab} onChange={setTab} tabs={[
                  { id: "daily", label: "Daily" },
                  { id: "weekly", label: "Weekly" },
                  { id: "monthly", label: "Monthly" },
                ]} />
              </div>
              <div className="p-5">
                {tab === "daily" && (
                  <div className="flex items-center gap-4">
                    <Donut size={120} thickness={14}
                      segments={(Object.keys(statusMeta) as AttStatus[]).map((st) => ({ label: statusMeta[st].label, value: counts[st], color: statusMeta[st].color }))}
                      center={<span className="font-display text-lg font-extrabold text-ink">{rate}%</span>} />
                    <div className="flex-1 space-y-2">
                      {(Object.keys(statusMeta) as AttStatus[]).map((st) => (
                        <div key={st} className="flex items-center justify-between text-[11.5px]">
                          <span className="flex items-center gap-1.5 font-semibold text-ink/65">
                            <span className="h-2 w-2 rounded-full" style={{ background: statusMeta[st].color }} />
                            {statusMeta[st].label}
                          </span>
                          <span className="font-mono font-bold text-ink tabular">{Math.round((counts[st] / total) * 100)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {tab === "weekly" && (
                  <div>
                    <Trend data={weekRate} h={110} unit="%" labels={attendanceWeek.map((d) => d.day)} />
                    <div className="mt-3 space-y-1.5">
                      {attendanceWeek.map((d) => (
                        <div key={d.day} className="flex items-center gap-2 text-[11px]">
                          <span className="w-8 font-mono font-bold text-ink/50">{d.day}</span>
                          <div className="flex h-3 flex-1 overflow-hidden rounded-full">
                            <div className="bg-pine-500" style={{ width: `${(d.present / (d.present + d.absent + d.late + d.excused)) * 100}%` }} />
                            <div className="bg-gold-400" style={{ width: `${(d.late / (d.present + d.absent + d.late + d.excused)) * 100}%` }} />
                            <div className="bg-coral-400" style={{ width: `${(d.absent / (d.present + d.absent + d.late + d.excused)) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                      <p className="pt-1 text-center font-mono text-[9px] text-ink/35">■ present · ■ late · ■ absent</p>
                    </div>
                  </div>
                )}
                {tab === "monthly" && (
                  <div>
                    <p className="mb-2 font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Attendance % by class · last 6 weeks</p>
                    <Heat rows={monthHeat} rowLabels={classes.slice(0, 8).map((c) => c.id)} colLabels={["W1", "W2", "W3", "W4", "W5", "W6"]}
                      colorFor={(v) => v >= 95 ? "var(--color-pine-600)" : v >= 88 ? "var(--color-pine-300)" : v >= 78 ? "var(--color-gold-300)" : "var(--color-coral-400)"} />
                    <div className="mt-3">
                      <Bars data={classes.slice(0, 6).map((c) => ({ label: c.id, value: c.attendance }))} h={100} format={(v) => `${v}%`} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div className="rounded-2xl border border-gold-300 bg-gold-50/60 p-4">
              <p className="flex items-center gap-2 text-[12.5px] font-bold text-ink">
                <Stethoscope size={14} className="text-gold-700" /> Pattern detected
              </p>
              <p className="mt-1 text-[12px] leading-snug text-ink/60">
                Absences spike <span className="font-bold text-ink">Mondays in 8B</span> (3 weeks in a row). AI suggests a guardian call and moving PE to period 1.
              </p>
              <Btn size="sm" variant="gold" className="mt-2.5" onClick={() => toast({ title: "AI action plan created", desc: "Added to today's priorities", tone: "success" })}>
                Apply suggestion
              </Btn>
            </div>
          </Reveal>
        </div>
      </div>
    </>
  );
}
