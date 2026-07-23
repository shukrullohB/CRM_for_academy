"use client";
import { useEffect, useState } from "react";
import {
  Award, ChevronDown, ClipboardCheck, DoorOpen, Loader2, Plus, School,
  TrendingUp, Users, X,
} from "lucide-react";
import { students } from "@/data/mock";
import type { ClassRoom } from "@/data/mock";
import { Avatar, Badge, Bar, Btn, Modal, PageHead, Reveal, Ring, scoreTone, useToast } from "@/components/ui";
import { Spark } from "@/components/charts";

const inputCls =
  "h-9.5 w-full rounded-xl border border-line bg-white px-3 text-[13px] text-ink outline-none transition-all focus:border-pine-400 focus:ring-4 focus:ring-pine-100";

const defaultSubjects = ["Math", "English", "Physics", "IT", "History"];

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
function toClass(r: any): ClassRoom {
  return {
    id: r.id, grade: r.grade, section: r.section, room: r.room, teacher: r.teacher,
    count: r.count, capacity: r.capacity, avg: Number(r.avg), attendance: r.attendance,
    trend: Array.from({ length: 6 }, (_, i) => Math.max(3, Math.min(5, Number(r.avg) + Math.sin(i * 1.1) * 0.12))),
    subjects: defaultSubjects,
  };
}

const emptyForm = { grade: "7", section: "C", room: "", teacher: "", capacity: "28" };

export default function ClassesPage() {
  const toast = useToast();
  const [open, setOpen] = useState<string | null>("7A");
  const [list, setList] = useState<ClassRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [teacherNames, setTeacherNames] = useState<string[]>([]);

  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/classes")
      .then((r) => r.json())
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      .then((d) => setList(((d.classes ?? []) as any[]).map(toClass)))
      .catch(() => toast({ title: "Could not load classes", tone: "error" }))
      .finally(() => setLoading(false));
    fetch("/api/teachers")
      .then((r) => r.json())
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      .then((d) => setTeacherNames(((d.teachers ?? []) as any[]).map((t: { name: string }) => t.name)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createClass = async () => {
    setFormError(null);
    if (!form.room.trim()) { setFormError("Room is required"); return; }
    if (!form.teacher.trim()) { setFormError("Homeroom teacher is required"); return; }
    setSaving(true);
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, grade: Number(form.grade), capacity: Number(form.capacity) }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setFormError(data.error ?? "Could not create the class"); return; }
    setList((l) => [...l, toClass(data.klass)]);
    setAdding(false);
    setForm(emptyForm);
    toast({ title: `Class ${data.klass.id} created 🎉`, desc: `Room ${data.klass.room} · ${data.klass.teacher}`, tone: "success" });
  };

  const totalSeats = list.reduce((n, c) => n + c.capacity, 0);
  const totalKids = list.reduce((n, c) => n + c.count, 0);

  return (
    <>
      <PageHead
        title="Classes"
        sub={loading ? "Loading sections…" : `${list.length} sections · ${totalKids}/${totalSeats} seats filled (${totalSeats ? Math.round((totalKids / totalSeats) * 100) : 0}%)`}
        actions={
          <>
            <Btn icon={TrendingUp} onClick={() => toast({ title: "Cross-class analytics exported", tone: "success" })}>Compare</Btn>
            <Btn variant="primary" icon={Plus} onClick={() => { setAdding(true); setFormError(null); }}>New Section</Btn>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading
          ? [...Array(6)].map((_, i) => <div key={i} className="shimmer h-48 rounded-2xl" />)
          : list.map((c, i) => {
            const expanded = open === c.id;
            const roster = students.filter((s) => s.grade === c.id).slice(0, 3);
            return (
              <Reveal key={c.id} delay={i * 35}>
                <div className={`lift overflow-hidden rounded-2xl border bg-white transition-colors ${expanded ? "border-pine-400 shadow-[var(--shadow-lift)]" : "border-line"}`}>
                  <button onClick={() => setOpen(expanded ? null : c.id)} className="block w-full p-4 text-left">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 flex-col items-center justify-center rounded-xl bg-pine-900 text-white transition-transform duration-300 hover:rotate-3 hover:scale-105">
                          <span className="font-display text-[17px] leading-none font-extrabold">{c.grade}</span>
                          <span className="font-mono text-[8.5px] tracking-widest text-gold-400">{c.section}</span>
                        </span>
                        <div>
                          <p className="font-display text-[15px] font-extrabold text-ink">Class {c.id}</p>
                          <p className="flex items-center gap-1 text-[11px] text-ink/50"><DoorOpen size={11} /> Room {c.room} · {c.teacher}</p>
                        </div>
                      </div>
                      <ChevronDown size={16} className={`mt-1 text-ink/35 transition-transform duration-300 ${expanded ? "rotate-180 text-pine-700" : ""}`} />
                    </div>

                    <div className="mt-3 grid grid-cols-3 items-center gap-2">
                      <div>
                        <p className="font-mono text-[10px] font-bold text-ink/40 uppercase">Pupils</p>
                        <p className="font-display text-lg font-extrabold text-ink">{c.count}<span className="text-[11px] font-semibold text-ink/35">/{c.capacity}</span></p>
                        <Bar value={(c.count / c.capacity) * 100} h={4} className="mt-1" color={c.count >= c.capacity ? "var(--color-coral-500)" : "var(--color-pine-500)"} />
                      </div>
                      <div className="text-center">
                        <p className="font-mono text-[10px] font-bold text-ink/40 uppercase">Avg grade</p>
                        <Badge tone={scoreTone(c.avg)}>{c.avg.toFixed(1)}</Badge>
                      </div>
                      <div className="flex justify-end">
                        <Ring value={c.attendance} size={46} stroke={5}>
                          <span className="font-mono text-[9px] font-extrabold text-ink">{c.attendance}</span>
                        </Ring>
                      </div>
                    </div>
                  </button>

                  <div className="flex flex-wrap gap-1 px-4 pb-3">
                    {c.subjects.map((s) => (
                      <span key={s} className="rounded-md bg-paper px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink/50 transition-colors hover:bg-pine-100 hover:text-pine-800">{s}</span>
                    ))}
                  </div>

                  <div className={`grid transition-all duration-300 ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <div className="space-y-3 border-t border-line bg-paper/40 p-4">
                        <div className="flex items-center gap-3">
                          <Spark data={c.trend} w={120} h={36} color="var(--color-pine-500)" />
                          <div className="text-[11px] text-ink/55">
                            <p className="flex items-center gap-1 font-bold text-ink/75"><TrendingUp size={11} className={c.trend[5] >= c.trend[0] ? "text-pine-600" : "text-coral-500"} /> Term trend</p>
                            <p>{c.trend[0].toFixed(1)} → {c.trend[5].toFixed(1)} average</p>
                          </div>
                        </div>
                        <div>
                          <p className="mb-1.5 font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Top pupils</p>
                          {roster.map((s) => (
                            <div key={s.id} className="flex items-center gap-2 rounded-lg py-1">
                              <Avatar name={s.name} size={24} />
                              <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-ink/75">{s.name}</span>
                              <Badge tone={scoreTone(s.gpa)}>{s.gpa.toFixed(1)}</Badge>
                            </div>
                          ))}
                          {roster.length === 0 && <p className="text-[11px] text-ink/40">Roster syncing…</p>}
                        </div>
                        <div className="flex gap-1.5">
                          <Btn size="sm" icon={Award} className="flex-1" onClick={() => toast({ title: `Gradebook opened for ${c.id}`, tone: "info" })}>Gradebook</Btn>
                          <Btn size="sm" icon={ClipboardCheck} className="flex-1" onClick={() => toast({ title: `Attendance for ${c.id}`, desc: `${c.count} pupils to mark`, tone: "info" })}>Attendance</Btn>
                          <Btn size="sm" icon={Users} onClick={() => toast({ title: `Roster for ${c.id}`, tone: "info" })} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}

        <Reveal delay={list.length * 35}>
          <button onClick={() => { setAdding(true); setFormError(null); }}
            className="group flex min-h-56 w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line text-ink/35 transition-all duration-300 hover:border-pine-400 hover:bg-pine-50/50 hover:text-pine-700">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink/5 transition-all duration-300 group-hover:scale-110 group-hover:bg-pine-100">
              <Plus size={22} />
            </span>
            <span className="text-sm font-bold">Open a new section</span>
            <span className="flex items-center gap-1 font-mono text-[10px]"><School size={11} /> {Math.max(0, totalSeats - totalKids)} free seats available</span>
          </button>
        </Reveal>
      </div>

      {/* create modal */}
      <Modal open={adding} onClose={() => setAdding(false)} title="Create New Class" width="max-w-lg">
        {formError && (
          <div className="anim-pop mb-3 flex items-start gap-2 rounded-xl border border-coral-200 bg-coral-50 px-3 py-2.5">
            <X size={14} className="mt-0.5 shrink-0 text-coral-500" />
            <p className="text-[12px] font-semibold text-coral-700">{formError}</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Grade *</span>
            <select className={inputCls} value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>
              {[5, 6, 7, 8, 9, 10, 11, 12].map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Section *</span>
            <select className={inputCls} value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>
              {["A", "B", "C"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Room *</span>
            <input className={inputCls} placeholder="e.g. 214" value={form.room}
              onChange={(e) => setForm({ ...form, room: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Capacity *</span>
            <input className={inputCls} type="number" min={1} max={40} value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          </label>
          <label className="col-span-2 block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Homeroom teacher *</span>
            <select className={inputCls} value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })}>
              <option value="">Select a teacher…</option>
              {teacherNames.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-3 rounded-xl bg-paper/70 px-3 py-2 font-mono text-[10px] text-ink/45">
          New class will be created as <span className="font-bold text-ink/70">{form.grade}{form.section}</span> · duplicate names are rejected automatically
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Btn onClick={() => setAdding(false)}>Cancel</Btn>
          <Btn variant="primary" icon={saving ? Loader2 : Plus} onClick={createClass} disabled={saving}>
            {saving ? "Creating…" : "Create class"}
          </Btn>
        </div>
      </Modal>
    </>
  );
}
