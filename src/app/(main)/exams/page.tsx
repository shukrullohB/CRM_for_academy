"use client";
import {
  BarChart3, CalendarDays, CheckCircle2, ClipboardList, DoorOpen, PenLine,
  Plus, Timer, Users,
} from "lucide-react";
import { examDistribution, exams } from "@/data/mock";
import { Avatar, Badge, Bar, Btn, Card, PageHead, Reveal, useToast } from "@/components/ui";
import { Bars, HBar, Trend } from "@/components/charts";

const examRooms = [
  { name: "Hall A", seats: 120, used: 74, exams: 2 },
  { name: "Hall B", seats: 80, used: 51, exams: 2 },
  { name: "Room 210", seats: 30, used: 21, exams: 1 },
  { name: "Lab 1", seats: 24, used: 0, exams: 0 },
];

const classResults = [
  { c: "11A", avg: 4.6 }, { c: "7A", avg: 4.4 }, { c: "9B", avg: 4.1 },
  { c: "10A", avg: 4.0 }, { c: "8A", avg: 3.7 }, { c: "8B", avg: 3.4 },
];

export default function ExamsPage() {
  const toast = useToast();
  return (
    <>
      <PageHead
        title="Exams"
        sub={`${exams.filter((e) => e.status === "upcoming").length} upcoming · ${exams.filter((e) => e.status === "graded").length} graded this week`}
        actions={<Btn variant="primary" icon={Plus} onClick={() => toast({ title: "Exam scheduling wizard opened", tone: "info" })}>Schedule Exam</Btn>}
      />

      {/* summary */}
      <div className="anim-rise mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "School average", v: "4.1", d: "▲ 0.2 vs spring", icon: BarChart3, tone: "bg-pine-50 text-pine-700" },
          { l: "Highest paper", v: "98/100", d: "Dilnoza R. · Math olympiad", icon: CheckCircle2, tone: "bg-gold-50 text-gold-700" },
          { l: "Pass rate", v: "93%", d: "across 5 exams", icon: ClipboardList, tone: "bg-lake-50 text-lake-700" },
          { l: "Seats allocated", v: "146/254", d: "4 rooms prepared", icon: Users, tone: "bg-coral-50 text-coral-600" },
        ].map((x) => (
          <div key={x.l} className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${x.tone}`}><x.icon size={17} /></span>
            <div className="min-w-0">
              <p className="font-display text-lg leading-tight font-extrabold text-ink">{x.v}</p>
              <p className="truncate text-[10.5px] text-ink/45">{x.l} · {x.d}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {/* schedule + results */}
        <div className="space-y-4 xl:col-span-2">
          <Reveal>
            <Card title="Exam Schedule" icon={<PenLine size={16} />}>
              <div className="space-y-2">
                {exams.map((e) => (
                  <div key={e.id} className={`group flex flex-wrap items-center gap-3 rounded-xl border p-3 transition-all duration-200 hover:translate-x-1 ${
                    e.status === "upcoming" ? "border-line bg-white hover:border-lake-300 hover:bg-lake-50/40" : "border-line bg-paper/40"
                  }`}>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl font-mono text-[10px] font-extrabold ${
                      e.status === "upcoming" ? "bg-lake-100 text-lake-700" : "bg-pine-100 text-pine-700"
                    }`}>
                      {e.date.split(" ")[1]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-ink">{e.subject}</p>
                      <p className="flex flex-wrap items-center gap-x-2 text-[10.5px] text-ink/50">
                        <span>{e.date} · {e.time}</span>
                        <span className="flex items-center gap-0.5"><Timer size={10} /> {e.duration}</span>
                        <span className="flex items-center gap-0.5"><DoorOpen size={10} /> {e.room}</span>
                        <span className="flex items-center gap-0.5"><Users size={10} /> {e.seats} seats</span>
                      </p>
                    </div>
                    <Badge tone="dark">{e.klass}</Badge>
                    <Badge tone={e.status === "upcoming" ? "blue" : "green"} dot>{e.status}</Badge>
                    <Btn size="sm" variant={e.status === "graded" ? "primary" : "outline"}
                      onClick={() => toast({ title: e.status === "graded" ? "Results published" : "Invigilator briefing scheduled", desc: `${e.subject} · ${e.klass}`, tone: "success" })}>
                      {e.status === "graded" ? "Results" : "Prepare"}
                    </Btn>
                  </div>
                ))}
              </div>
            </Card>
          </Reveal>

          <Reveal delay={80}>
            <Card title="Results — Chemistry Midterm · 11A" icon={<BarChart3 size={16} />}
              action={<Badge tone="green">Avg 4.3</Badge>}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1 font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Score distribution</p>
                  <Bars data={examDistribution.map((v, i) => ({ label: String(i + 1), value: v }))} h={130}
                    color="var(--color-pine-500)" format={(v) => `${v} pupils`} />
                </div>
                <div>
                  <p className="mb-2 font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Average by class · last 5 exams</p>
                  <div className="space-y-2.5">
                    {classResults.map((c, i) => (
                      <HBar key={c.c} label={<><Avatar name={c.c} size={18} /> {c.c}</>} value={c.avg} max={5} delay={i * 70}
                        color={c.avg >= 4.2 ? "var(--color-pine-500)" : c.avg >= 3.8 ? "var(--color-lake-500)" : "var(--color-gold-500)"}
                        right={<span>{c.avg.toFixed(1)}</span>} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-pine-50 p-3">
                <Avatar name="Umida Bahromova" size={30} />
                <p className="text-[12px] font-semibold text-pine-900">
                  <span className="font-extrabold">Umida B.</span> scored 98% — best paper in 5 years.
                  <span className="text-pine-700/70"> Topic mastery: organic chains.</span>
                </p>
              </div>
            </Card>
          </Reveal>
        </div>

        {/* rooms + analytics */}
        <div className="space-y-4">
          <Reveal delay={60}>
            <Card title="Exam Rooms" icon={<DoorOpen size={16} />}>
              <div className="space-y-3">
                {examRooms.map((r, i) => (
                  <div key={r.name} className="group rounded-xl border border-line p-3 transition-all hover:border-pine-300 hover:bg-pine-50/40">
                    <div className="flex items-center justify-between">
                      <p className="text-[12.5px] font-bold text-ink">{r.name}</p>
                      <Badge tone={r.exams > 0 ? "blue" : "gray"}>{r.exams} exam{r.exams === 1 ? "" : "s"}</Badge>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <Bar value={(r.used / r.seats) * 100} h={5} className="flex-1"
                        color={r.used / r.seats > 0.8 ? "var(--color-coral-500)" : "var(--color-pine-500)"} />
                      <span className="font-mono text-[10px] font-bold text-ink/55 tabular">{r.used}/{r.seats}</span>
                    </div>
                    <p className="mt-1 font-mono text-[9px] text-ink/35">{i * 7 + 3} invigilators assigned</p>
                  </div>
                ))}
              </div>
            </Card>
          </Reveal>

          <Reveal delay={120}>
            <Card title="Performance Analytics" icon={<CalendarDays size={16} />}>
              <Trend data={[3.7, 3.8, 3.9, 3.85, 4.0, 4.05, 4.1]} labels={["E1", "E2", "E3", "E4", "E5", "E6", "Now"]} h={110} color="var(--color-lake-500)" />
              <div className="mt-3 rounded-xl border border-gold-300 bg-gold-50/70 p-3 text-[11.5px] leading-snug text-ink/70">
                <span className="font-extrabold text-ink">Pattern:</span> scores rise ~0.15 when exams start at 09:00 instead of 11:00. AI has pre-filled next month's schedule at 09:00.
              </div>
            </Card>
          </Reveal>
        </div>
      </div>
    </>
  );
}
