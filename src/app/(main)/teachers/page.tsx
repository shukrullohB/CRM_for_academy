"use client";
import { useEffect, useState } from "react";
import {
  Banknote, CalendarDays, Check, Clock, FileText, Loader2, Mail, MessageCircle,
  Phone, Presentation, Star, UserPlus, X,
} from "lucide-react";
import type { Teacher } from "@/data/mock";
import { Avatar, Badge, Bar, Btn, Card, Modal, MoneyInput, PageHead, Reveal, fmtUZS, parseAmount, useToast } from "@/components/ui";
import { Spark } from "@/components/charts";

const inputCls =
  "h-9.5 w-full rounded-xl border border-line bg-white px-3 text-[13px] text-ink outline-none transition-all focus:border-pine-400 focus:ring-4 focus:ring-pine-100";

const statusTone: Record<string, "green" | "amber" | "gray" | "blue"> = {
  "On campus": "green", Teaching: "amber", Away: "gray", "On leave": "blue",
};

const initialLeaves = [
  { id: 1, name: "Bobur Qodirov", subject: "PE", dates: "Oct 20 – Oct 22", reason: "Family event", cover: "Substitute arranged" },
  { id: 2, name: "Akmal Raximov", subject: "History", dates: "Nov 3 – Nov 4", reason: "Medical check", cover: "Needs substitute" },
];

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
function toTeacher(r: any): Teacher {
  return {
    id: r.id, name: r.name, subject: r.subject,
    classes: String(r.classesText || "").split(",").map((x: string) => x.trim()).filter(Boolean),
    phone: r.phone, email: r.email, rating: Number(r.rating), load: r.load,
    salary: r.salary, status: r.status as Teacher["status"], joined: r.joined,
    trend: Array.from({ length: 6 }, (_, i) => Math.max(3.5, Math.min(5, Number(r.rating) + Math.sin(i) * 0.08))),
  };
}

const emptyForm = { name: "", subject: "Mathematics", email: "", phone: "", selectedClasses: [] as string[], load: "20", salary: "7000000" };

export default function TeachersPage() {
  const toast = useToast();
  const [leaves, setLeaves] = useState(initialLeaves);
  const [list, setList] = useState<Teacher[]>([]);
  const [classOptions, setClassOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/teachers")
      .then((r) => r.json())
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      .then((d) => setList(((d.teachers ?? []) as any[]).map(toTeacher)))
      .catch(() => toast({ title: "Could not load teachers", tone: "error" }))
      .finally(() => setLoading(false));
    fetch("/api/classes")
      .then((r) => r.json())
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      .then((d) => {
        const ids = ((d.classes ?? []) as { id: string }[])
          .map((c) => c.id)
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
        setClassOptions(ids);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createTeacher = async () => {
    setFormError(null);
    if (form.name.trim().length < 3) { setFormError("Teacher name must be at least 3 characters"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setFormError("Enter a valid email address"); return; }
    setSaving(true);
    const res = await fetch("/api/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        classes: form.selectedClasses,
        load: Number(form.load),
        salary: parseAmount(form.salary),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setFormError(data.error ?? "Could not save the teacher"); return; }
    setList((l) => [toTeacher(data.teacher), ...l]);
    setAdding(false);
    setForm(emptyForm);
    toast({ title: "Teacher added 🎉", desc: `${data.teacher.name} · ${data.teacher.subject}`, tone: "success" });
  };

  const avgRating = list.length ? (list.reduce((n, t) => n + t.rating, 0) / list.length).toFixed(1) : "—";

  return (
    <>
      <PageHead
        title="Teachers"
        sub={loading ? "Loading faculty…" : `${list.length} subject faculty · ${list.filter((t) => t.status === "Teaching").length} in class right now`}
        actions={<Btn variant="primary" icon={UserPlus} onClick={() => { setAdding(true); setFormError(null); }}>Add Teacher</Btn>}
      />

      <div className="anim-rise mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Faculty members", v: loading ? "…" : String(list.length), icon: Presentation },
          { l: "Average rating", v: `${avgRating} ★`, icon: Star },
          { l: "Avg weekly load", v: loading ? "…" : `${Math.round(list.reduce((n, t) => n + t.load, 0) / (list.length || 1))} lessons`, icon: Clock },
          { l: "Payroll this month", v: loading ? "…" : fmtUZS(list.reduce((n, t) => n + t.salary, 0)), icon: Banknote },
        ].map((x, i) => (
          <div key={x.l} className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-4" style={{ animationDelay: `${i * 50}ms` }}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-50 text-pine-700"><x.icon size={17} /></span>
            <div className="min-w-0">
              <p className="truncate font-display text-lg leading-tight font-extrabold text-ink">{x.v}</p>
              <p className="text-[11px] text-ink/45">{x.l}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="grid gap-4 sm:grid-cols-2 xl:col-span-2">
          {loading
            ? [...Array(6)].map((_, i) => <div key={i} className="shimmer h-52 rounded-2xl" />)
            : list.map((t, i) => (
              <Reveal key={t.id} delay={i * 45}>
                <div className="group lift h-full rounded-2xl border border-line bg-white p-4 hover:border-pine-300">
                  <div className="flex items-start gap-3">
                    <Avatar name={t.name} size={44} online={t.status !== "On leave"} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[15px] font-extrabold text-ink">{t.name}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge tone="dark">{t.subject}</Badge>
                        <Badge tone={statusTone[t.status] ?? "gray"} dot>{t.status}</Badge>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 rounded-lg bg-gold-50 px-2 py-1 font-mono text-[11px] font-extrabold text-gold-700">
                      <Star size={11} className="fill-gold-500 text-gold-500" /> {t.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {t.classes.map((c) => (
                      <span key={c} className="rounded-md border border-line bg-paper/70 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-ink/55 transition-colors group-hover:border-pine-200">{c}</span>
                    ))}
                    {t.classes.length === 0 && <span className="text-[10px] text-ink/35">No classes assigned yet</span>}
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="text-ink/45">Weekly load</span>
                      <span className="font-mono font-bold text-ink/65">{t.load} / 30</span>
                    </div>
                    <Bar value={(t.load / 30) * 100} h={5} className="mt-1"
                      color={t.load > 26 ? "var(--color-coral-500)" : "var(--color-pine-500)"} />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/60 pt-3">
                    <div className="min-w-0 space-y-0.5 text-[10.5px] text-ink/50">
                      <p className="flex items-center gap-1.5 truncate"><Phone size={10} /> {t.phone}</p>
                      <p className="flex items-center gap-1.5 truncate"><Mail size={10} /> {t.email}</p>
                    </div>
                    <Spark data={t.trend} w={70} h={26} fill={false}
                      color={t.rating >= 4.7 ? "var(--color-gold-500)" : "var(--color-pine-500)"} />
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    <Btn size="sm" icon={MessageCircle} className="flex-1" onClick={() => toast({ title: `Chat with ${t.name.split(" ")[0]} opened`, tone: "info" })}>Chat</Btn>
                    <Btn size="sm" icon={CalendarDays} onClick={() => toast({ title: `${t.name}'s schedule`, desc: `${t.load} lessons this week`, tone: "info" })} />
                    <Btn size="sm" icon={FileText} onClick={() => toast({ title: "Documents vault", desc: "Contract, diploma, ID — all valid", tone: "info" })} />
                  </div>
                </div>
              </Reveal>
            ))}
        </div>

        <div className="space-y-4">
          <Reveal delay={60}>
            <Card title="Leave Requests" icon={<CalendarDays size={16} />} action={<Badge tone="amber">{leaves.length} pending</Badge>}>
              {leaves.length === 0 ? (
                <p className="py-4 text-center font-mono text-[11px] text-ink/40">All caught up 🎉</p>
              ) : (
                <div className="space-y-2">
                  {leaves.map((l) => (
                    <div key={l.id} className="rounded-xl border border-line p-3 transition-colors hover:border-gold-300 hover:bg-gold-50/40">
                      <div className="flex items-center gap-2">
                        <Avatar name={l.name} size={28} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12.5px] font-bold text-ink">{l.name}</p>
                          <p className="font-mono text-[9.5px] text-ink/40">{l.subject} · {l.dates}</p>
                        </div>
                      </div>
                      <p className="mt-1.5 text-[11.5px] text-ink/55">{l.reason} · <span className="font-semibold">{l.cover}</span></p>
                      <div className="mt-2 flex gap-1.5">
                        <Btn size="sm" variant="primary" icon={Check} onClick={() => { setLeaves((x) => x.filter((y) => y.id !== l.id)); toast({ title: "Leave approved", desc: `${l.name} · ${l.dates}`, tone: "success" }); }}>Approve</Btn>
                        <Btn size="sm" variant="outline" icon={X} onClick={() => { setLeaves((x) => x.filter((y) => y.id !== l.id)); toast({ title: "Request declined", tone: "warn" }); }}>Decline</Btn>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </Reveal>

          <Reveal delay={120}>
            <Card title="Salary — October" icon={<Banknote size={16} />} action={<Badge tone="green">Paid {Math.max(0, list.length - 2)}/{list.length}</Badge>}>
              <div className="space-y-0.5">
                {list.slice(0, 6).map((t, i) => (
                  <div key={t.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-pine-50">
                    <Avatar name={t.name} size={26} />
                    <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-ink/75">{t.name}</span>
                    <span className="font-mono text-[11px] font-bold text-ink tabular">{fmtUZS(t.salary)}</span>
                    <Badge tone={i < Math.max(0, list.length - 2) ? "green" : "amber"}>{i < Math.max(0, list.length - 2) ? "paid" : "queued"}</Badge>
                  </div>
                ))}
              </div>
              <Btn size="sm" className="mt-3 w-full" onClick={() => toast({ title: "Payout batch scheduled", desc: "Remaining salaries · Friday 17:00", tone: "success" })}>
                Schedule remaining payouts
              </Btn>
            </Card>
          </Reveal>
        </div>
      </div>

      {/* create modal */}
      <Modal open={adding} onClose={() => setAdding(false)} title="Add Teacher" width="max-w-xl">
        {formError && (
          <div className="anim-pop mb-3 flex items-start gap-2 rounded-xl border border-coral-200 bg-coral-50 px-3 py-2.5">
            <X size={14} className="mt-0.5 shrink-0 text-coral-500" />
            <p className="text-[12px] font-semibold text-coral-700">{formError}</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Full name *</span>
            <input className={inputCls} placeholder="e.g. Sherzod Toshmatov" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Subject *</span>
            <select className={inputCls} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
              {["Mathematics", "English", "Physics", "Chemistry", "Biology", "History", "IT & CS", "Literature", "Geography", "PE"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="col-span-2 block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Assigned classes</span>
            {classOptions.length === 0 ? (
              <p className="rounded-xl border border-line bg-paper/60 px-3 py-2.5 text-[12px] text-ink/45">Loading classes…</p>
            ) : (
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-white p-2.5">
                {classOptions.map((id) => {
                  const checked = form.selectedClasses.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          selectedClasses: checked
                            ? form.selectedClasses.filter((c) => c !== id)
                            : [...form.selectedClasses, id],
                        })
                      }
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                        checked
                          ? "border-pine-500 bg-pine-50 text-pine-800"
                          : "border-line bg-paper/50 text-ink/55 hover:border-pine-300"
                      }`}
                    >
                      {id}
                    </button>
                  );
                })}
              </div>
            )}
            {form.selectedClasses.length > 0 && (
              <p className="mt-1 text-[10.5px] text-ink/40">
                Selected: {form.selectedClasses.join(", ")}
              </p>
            )}
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Email *</span>
            <input className={inputCls} type="email" placeholder="name@maktab.uz" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Phone *</span>
            <input className={inputCls} placeholder="+998 90 123 45 67" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Weekly load (lessons)</span>
            <input className={inputCls} type="number" min={1} max={35} value={form.load}
              onChange={(e) => setForm({ ...form, load: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Salary (so'm / month)</span>
            <MoneyInput className={inputCls} value={form.salary}
              onChange={(v) => setForm({ ...form, salary: v })} />
          </label>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Btn onClick={() => setAdding(false)}>Cancel</Btn>
          <Btn variant="primary" icon={saving ? Loader2 : UserPlus} onClick={createTeacher} disabled={saving}>
            {saving ? "Saving…" : "Add teacher"}
          </Btn>
        </div>
      </Modal>
    </>
  );
}
