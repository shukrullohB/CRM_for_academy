"use client";
import { useMemo, useState } from "react";
import {
  AlertTriangle, Award, Crown, Download, FileText, Medal, Sparkles, TrendingUp,
} from "lucide-react";
import { classes, students } from "@/data/mock";
import {
  Avatar, Badge, Btn, Chip, PageHead, Reveal, downloadCSV, scoreTone, useToast,
} from "@/components/ui";
import { Bars, Trend } from "@/components/charts";

const subjects = ["Mathematics", "English", "Physics", "Chemistry", "IT & CS"];
const assessments = ["Quiz 1", "HW 3", "Midterm", "Quiz 2", "Essay"];

function seedScore(sid: string, a: number, gpa: number) {
  const jitter = ((sid.charCodeAt(4) + a * 31) % 21) / 10 - 1; // -1 .. +1
  return Math.max(2, Math.min(5, Math.round((gpa + jitter) * 10) / 10));
}

export default function GradesPage() {
  const toast = useToast();
  const [klass, setKlass] = useState("7A");
  const [subject, setSubject] = useState("Mathematics");
  const roster = useMemo(() => students.filter((s) => s.grade === klass), [klass]);

  const [grid, setGrid] = useState<Record<string, number>>(() => {
    const g: Record<string, number> = {};
    students.forEach((s) => assessments.forEach((_, a) => { g[`${s.id}-${a}`] = seedScore(s.id, a, s.gpa); }));
    return g;
  });

  const setScore = (id: string, a: number, v: number) =>
    setGrid((g) => ({ ...g, [`${id}-${a}`]: Math.max(1, Math.min(5, v)) }));

  const avg = (s: (typeof students)[number]) => {
    const vals = assessments.map((_, a) => grid[`${s.id}-${a}`] ?? 0);
    return vals.reduce((x, y) => x + y, 0) / vals.length;
  };

  const classAvg = roster.length ? roster.reduce((n, s) => n + avg(s), 0) / roster.length : 0;
  const sorted = [...roster].sort((a, b) => avg(b) - avg(a));
  const passRate = roster.length ? Math.round((roster.filter((s) => avg(s) >= 3).length / roster.length) * 100) : 100;

  const dist = [0, 0, 0, 0, 0]; // buckets 1..5
  roster.forEach((s) => { dist[Math.min(4, Math.max(0, Math.round(avg(s)) - 1))]++; });

  return (
    <>
      <PageHead
        title="Grades"
        sub={`Gradebook · ${klass} · ${subject} — click any cell to edit, averages update live`}
        actions={
          <>
            <Btn icon={Sparkles} onClick={() => toast({ title: "AI grade analysis", desc: "Quiz 2 dipped 0.3 — consider a review lesson before the final", tone: "info" })}>
              AI Insight
            </Btn>
            <Btn icon={FileText} onClick={() => { toast({ title: "PDF export queued", desc: "Gradebook will download shortly", tone: "success" }); }}>PDF</Btn>
            <Btn icon={Download} onClick={() => {
              downloadCSV(`grades-${klass}.csv`, [
                ["Student", ...assessments, "Average"],
                ...roster.map((s) => [s.name, ...assessments.map((_, a) => grid[`${s.id}-${a}`]), avg(s).toFixed(2)]),
              ]);
              toast({ title: "Excel exported", tone: "success" });
            }}>Excel</Btn>
          </>
        }
      />

      {/* controls */}
      <div className="anim-rise mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {classes.map((c) => <Chip key={c.id} active={klass === c.id} onClick={() => setKlass(c.id)}>{c.id}</Chip>)}
        </div>
        <span className="mx-1 h-5 w-px bg-line" />
        <div className="flex flex-wrap gap-1.5">
          {subjects.map((s) => <Chip key={s} active={subject === s} onClick={() => setSubject(s)}>{s}</Chip>)}
        </div>
      </div>

      {/* stats */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Class average", v: classAvg.toFixed(2), icon: Award, tone: "bg-pine-50 text-pine-700" },
          { l: "Top score", v: sorted[0] ? avg(sorted[0]).toFixed(2) : "—", icon: Crown, tone: "bg-gold-50 text-gold-700" },
          { l: "Pass rate", v: `${passRate}%`, icon: Medal, tone: "bg-lake-50 text-lake-700" },
          { l: "Needs support", v: String(roster.filter((s) => avg(s) < 3).length), icon: AlertTriangle, tone: "bg-coral-50 text-coral-600" },
        ].map((x) => (
          <div key={x.l} className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${x.tone}`}><x.icon size={17} /></span>
            <div>
              <p className="font-display text-xl leading-none font-extrabold text-ink tabular">{x.v}</p>
              <p className="mt-1 text-[10.5px] text-ink/45">{x.l}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {/* gradebook */}
        <Reveal className="xl:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-b border-line bg-paper/60 font-mono text-[9.5px] font-bold tracking-[0.12em] text-ink/40 uppercase">
                    <th className="px-4 py-3">Student</th>
                    {assessments.map((a) => <th key={a} className="px-2 py-3 text-center">{a}</th>)}
                    <th className="px-4 py-3 text-center">Average</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((s) => {
                    const a = avg(s);
                    return (
                      <tr key={s.id} className={`group border-b border-line/60 transition-colors last:border-0 hover:bg-pine-50/60 ${a < 3 ? "bg-coral-50/40" : ""}`}>
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={s.name} size={28} />
                            <div>
                              <p className="text-[12.5px] leading-tight font-bold text-ink">{s.name}</p>
                              <p className="font-mono text-[9px] text-ink/35">{s.id}</p>
                            </div>
                            {sorted.indexOf(s) === 0 && <Crown size={13} className="text-gold-500" />}
                          </div>
                        </td>
                        {assessments.map((_, ai) => (
                          <td key={ai} className="px-2 py-2 text-center">
                            <input
                              type="number" min={1} max={5} step={0.1}
                              value={grid[`${s.id}-${ai}`]}
                              onChange={(e) => setScore(s.id, ai, parseFloat(e.target.value) || 1)}
                              className="grade-cell w-13 rounded-md border border-transparent bg-transparent px-1 py-1 text-center font-mono text-[12px] font-bold text-ink transition-colors hover:border-line hover:bg-white focus:bg-white"
                            />
                          </td>
                        ))}
                        <td className="px-4 py-2 text-center">
                          <span key={a.toFixed(1)} className="anim-pop inline-block">
                            <Badge tone={scoreTone(a)}>{a.toFixed(2)}</Badge>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {roster.length === 0 && (
                    <tr><td colSpan={7} className="px-4 py-8 text-center text-xs text-ink/40">Roster syncing for this section…</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>

        {/* analytics */}
        <div className="space-y-4">
          <Reveal delay={60}>
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="mb-2 flex items-center gap-2 font-display text-[15px] font-bold text-ink">
                <TrendingUp size={16} className="text-pine-600" /> Performance trend
              </p>
              <Trend data={[3.8, 3.9, 4.0, 3.95, 4.1, 4.05, 4.2, 4.15]} labels={["S1", "S2", "S3", "S4", "S5", "S6", "S7", "Now"]} h={120} />
              <div className="mt-2">
                <Bars data={[{ label: "1-2", value: dist[0] + dist[1] }, { label: "3", value: dist[2] }, { label: "4", value: dist[3] }, { label: "5", value: dist[4] }]} h={90}
                  color="var(--color-lake-500)" format={(v) => `${v} pupils`} />
                <p className="mt-1 text-center font-mono text-[9px] text-ink/35">Grade distribution</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="mb-2 font-display text-[15px] font-bold text-ink">Leaderboard</p>
              {sorted.slice(0, 3).map((s, i) => (
                <div key={s.id} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-gold-50">
                  <span className={`font-display text-[15px] font-extrabold ${["text-gold-600", "text-ink/45", "text-[#b45309]"][i]}`}>{i + 1}</span>
                  <Avatar name={s.name} size={28} />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] font-bold text-ink">{s.name}</span>
                  <Badge tone="green">{avg(s).toFixed(2)}</Badge>
                </div>
              ))}
              <p className="my-2 h-px bg-line" />
              <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold text-coral-600"><AlertTriangle size={13} /> At risk in {subject}</p>
              {sorted.filter((s) => avg(s) < 3.3).slice(0, 3).map((s) => (
                <div key={s.id} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-coral-50">
                  <Avatar name={s.name} size={28} />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-ink/75">{s.name}</span>
                  <Badge tone="red">{avg(s).toFixed(2)}</Badge>
                </div>
              ))}
              {sorted.filter((s) => avg(s) < 3.3).length === 0 && (
                <p className="px-2 text-[11.5px] text-ink/40">Nobody below 3.3 — great shape! 🎉</p>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </>
  );
}
