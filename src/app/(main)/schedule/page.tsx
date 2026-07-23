"use client";
import { useMemo, useState } from "react";
import {
  AlertTriangle, CalendarDays, DoorOpen, GripVertical, LayoutGrid, List,
  Presentation,
} from "lucide-react";
import { periods, scheduleSeed, teachers, weekDays } from "@/data/mock";
import type { SchedBlock } from "@/data/mock";
import { Badge, Btn, Chip, PageHead, Reveal, Tabs, useToast } from "@/components/ui";

type Cell = { day: number; period: number; block: SchedBlock };

const rooms = [
  { name: "101", use: 78 }, { name: "105", use: 84 }, { name: "108", use: 91 },
  { name: "202", use: 66 }, { name: "204", use: 73 }, { name: "Lab 1", use: 58 },
  { name: "Lab 2", use: 88 }, { name: "Gym", use: 42 },
];

export default function SchedulePage() {
  const toast = useToast();
  const [view, setView] = useState("week");
  const [day, setDay] = useState(0);
  const [teacherFilter, setTeacherFilter] = useState("All");
  const [cells, setCells] = useState<Cell[]>(() =>
    scheduleSeed.map(([d, p, block]) => ({ day: d, period: p, block })));
  const [drag, setDrag] = useState<Cell | null>(null);
  const [over, setOver] = useState<string | null>(null);

  const visible = useMemo(
    () => cells.filter((c) => teacherFilter === "All" || c.block.teacher.startsWith(teacherFilter.split(" ")[0])),
    [cells, teacherFilter],
  );

  const at = (d: number, p: number) => visible.find((c) => c.day === d && c.period === p);

  const drop = (d: number, p: number) => {
    if (!drag) return;
    if (d === drag.day && p === drag.period) { setDrag(null); setOver(null); return; }
    const occupied = cells.find((c) => c.day === d && c.period === p && c.block.id !== drag.block.id);
    const moved = drag;
    setCells((prev) => {
      const withoutOrigin = prev.filter((c) => !(c.day === moved.day && c.period === moved.period));
      const cleared = withoutOrigin.filter((c) => !(c.day === d && c.period === p));
      const swap: Cell[] = occupied ? [{ day: moved.day, period: moved.period, block: occupied.block }] : [];
      return [...cleared, ...swap, { day: d, period: p, block: moved.block }];
    });
    setDrag(null);
    setOver(null);
    toast({ title: "Lesson moved", desc: `${moved.block.subject} · ${moved.block.klass} → ${weekDays[d]} ${periods[p]}${occupied ? " · swapped" : ""}`, tone: "success" });
  };

  const conflicts = useMemo(() => {
    const roomUse = new Map<string, number>();
    visible.forEach((c) => roomUse.set(`${c.day}-${c.period}-${c.block.room}`, (roomUse.get(`${c.day}-${c.period}-${c.block.room}`) ?? 0) + 1));
    return [...roomUse.values()].filter((n) => n > 1).length;
  }, [visible]);

  return (
    <>
      <PageHead
        title="Schedule"
        sub="Drag any lesson to a free slot — rooms and teachers re-check automatically"
        actions={
          <>
            <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-1">
              <button onClick={() => setView("week")} className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition-all ${view === "week" ? "bg-pine-900 text-white" : "text-ink/50 hover:bg-pine-50"}`}>
                <LayoutGrid size={13} /> Week
              </button>
              <button onClick={() => setView("day")} className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition-all ${view === "day" ? "bg-pine-900 text-white" : "text-ink/50 hover:bg-pine-50"}`}>
                <List size={13} /> Day
              </button>
            </div>
            <select
              value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.target.value)}
              className="h-9.5 rounded-xl border border-line bg-white px-3 text-[12.5px] font-semibold text-ink/75 outline-none transition-colors focus:border-pine-400"
            >
              <option>All</option>
              {teachers.map((t) => <option key={t.id} value={t.name}>{t.name}</option>)}
            </select>
            <Btn variant="primary" icon={CalendarDays} onClick={() => toast({ title: "Timetable published", desc: "Parents & students notified", tone: "success" })}>
              Publish
            </Btn>
          </>
        }
      />

      {/* legend + conflicts */}
      <div className="anim-rise mb-4 flex flex-wrap items-center gap-2">
        {[
          { s: "Math", c: "var(--color-lake-500)" }, { s: "Physics", c: "var(--color-coral-500)" },
          { s: "IT & CS", c: "var(--color-pine-500)" }, { s: "English", c: "var(--color-gold-500)" },
          { s: "Chemistry", c: "#8b5cf6" }, { s: "Biology", c: "#0d9488" }, { s: "History", c: "#b45309" },
          { s: "PE", c: "#65a30d" }, { s: "Literature", c: "#be185d" },
        ].map((x) => (
          <span key={x.s} className="flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[10.5px] font-bold text-ink/60 transition-colors hover:border-ink/25">
            <span className="h-2 w-2 rounded-full" style={{ background: x.c }} /> {x.s}
          </span>
        ))}
        <span className={`ml-auto flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold ${conflicts ? "bg-coral-50 text-coral-600" : "bg-pine-50 text-pine-700"}`}>
          <AlertTriangle size={12} /> {conflicts ? `${conflicts} room conflict${conflicts > 1 ? "s" : ""}` : "No room conflicts"}
        </span>
      </div>

      <div className="grid gap-5 xl:grid-cols-4">
        <Reveal className="xl:col-span-3">
          {view === "week" ? (
            <div className="overflow-x-auto rounded-2xl border border-line bg-white p-3">
              <div className="min-w-[760px]">
                <div className="grid grid-cols-[52px_repeat(6,1fr)] gap-1.5">
                  <div />
                  {weekDays.map((d, i) => (
                    <div key={d} className={`rounded-lg py-1.5 text-center font-mono text-[10.5px] font-extrabold tracking-wider uppercase transition-colors ${i === 2 ? "bg-gold-100 text-gold-800" : "text-ink/45"}`}>
                      {d}{i === 2 && <span className="ml-1 rounded bg-gold-400 px-1 text-[8px] text-pine-950">today</span>}
                    </div>
                  ))}
                  {periods.map((p, pi) => (
                    <SlotRow key={p} period={p} pi={pi} at={at} drag={drag} over={over} setOver={setOver} setDrag={setDrag} drop={drop} />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-white p-4">
              <Tabs active={String(day)} onChange={(v) => setDay(Number(v))}
                tabs={weekDays.map((d, i) => ({ id: String(i), label: d }))} />
              <div className="mt-3 space-y-2">
                {periods.map((p, pi) => {
                  const c = at(day, pi);
                  return (
                    <div key={p} className={`flex items-center gap-3 rounded-xl border p-3 transition-all ${c ? "border-line bg-paper/40 hover:border-pine-300 hover:translate-x-1" : "border-dashed border-line/70"}`}>
                      <span className="w-12 font-mono text-[11px] font-bold text-ink/50 tabular">{p}</span>
                      {c ? (
                        <>
                          <span className="h-9 w-1.5 rounded-full" style={{ background: c.block.color }} />
                          <div className="flex-1">
                            <p className="text-[13px] font-bold text-ink">{c.block.subject} · {c.block.klass}</p>
                            <p className="text-[11px] text-ink/50">{c.block.teacher} · Room {c.block.room}</p>
                          </div>
                          <Badge tone="dark">{c.block.room}</Badge>
                        </>
                      ) : (
                        <span className="text-[11.5px] text-ink/30">Free period</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Reveal>

        {/* room allocation */}
        <Reveal delay={100}>
          <div className="rounded-2xl border border-line bg-white">
            <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
              <DoorOpen size={16} className="text-pine-600" />
              <h3 className="font-display text-[15px] font-bold text-ink">Room Allocation</h3>
            </div>
            <div className="space-y-3 p-5">
              {rooms.map((r, i) => (
                <div key={r.name} className="group cursor-default">
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="font-bold text-ink/70">Room {r.name}</span>
                    <span className={`font-mono font-bold tabular ${r.use > 85 ? "text-coral-600" : "text-ink/55"}`}>{r.use}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink/8">
                    <div className="grow-x h-full rounded-full transition-all group-hover:brightness-110"
                      style={{ width: `${r.use}%`, animationDelay: `${i * 70}ms`, background: r.use > 85 ? "var(--color-coral-500)" : r.use > 70 ? "var(--color-gold-500)" : "var(--color-pine-500)" }} />
                  </div>
                </div>
              ))}
              <div className="rounded-xl bg-pine-50 p-3 text-[11px] leading-snug font-semibold text-pine-800">
                <Presentation size={13} className="mb-1" />
                Lab 2 is nearly saturated — consider shifting one IT lesson to Room 214 (new lab).
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}

/* ---------------- week row ---------------- */

function SlotRow({
  period, pi, at, drag, over, setOver, setDrag, drop,
}: {
  period: string; pi: number;
  at: (d: number, p: number) => Cell | undefined;
  drag: Cell | null; over: string | null;
  setOver: (v: string | null) => void; setDrag: (c: Cell | null) => void;
  drop: (d: number, p: number) => void;
}) {
  return (
    <>
      <div className="flex items-center justify-end pr-1 font-mono text-[9.5px] font-bold text-ink/35 tabular">{period}</div>
      {weekDays.map((_, di) => {
        const cell = at(di, pi);
        const key = `${di}-${pi}`;
        return (
          <div
            key={key}
            onDragOver={(e) => { e.preventDefault(); setOver(key); }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); drop(di, pi); }}
            className={`min-h-[52px] rounded-lg border p-0.5 transition-all duration-150 ${
              over === key && drag ? "border-gold-500 bg-gold-50 ring-2 ring-gold-300" : cell ? "border-transparent" : "border-dashed border-line/70 bg-paper/30"
            }`}
          >
            {cell && (
              <div
                draggable
                onDragStart={() => setDrag(cell)}
                onDragEnd={() => { setDrag(null); setOver(null); }}
                className={`group h-full cursor-grab rounded-md border-l-[3px] px-1.5 py-1 transition-all duration-150 select-none hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing ${
                  drag?.block.id === cell.block.id ? "opacity-40" : ""
                }`}
                style={{ background: `color-mix(in srgb, ${cell.block.color} 12%, white)`, borderLeftColor: cell.block.color }}
              >
                <div className="flex items-start justify-between gap-0.5">
                  <p className="text-[10px] leading-tight font-extrabold text-ink">{cell.block.subject}</p>
                  <GripVertical size={10} className="mt-0.5 shrink-0 text-ink/25 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <p className="font-mono text-[8.5px] font-bold text-ink/55">{cell.block.klass} · {cell.block.room}</p>
                <p className="truncate text-[8px] text-ink/40">{cell.block.teacher}</p>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
