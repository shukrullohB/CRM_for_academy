"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Award, CalendarDays, Download, FileText, HeartPulse, Loader2, Phone,
  QrCode as QrIcon, ScanLine, Search, ShieldCheck, StickyNote, Upload, UserPlus,
  Users, Wallet, X,
} from "lucide-react";
import { payments } from "@/data/mock";
import type { Student } from "@/data/mock";
import {
  Avatar, Badge, Bar, Btn, Chip, Modal, MoneyInput, PageHead, QrCode, RiskMeter, Tabs,
  downloadCSV, fmtUZS, parseAmount, scoreTone, useToast,
} from "@/components/ui";
import { Heat, Spark } from "@/components/charts";

const sections = ["5A", "5B", "6A", "6B", "7A", "7B", "8A", "8B", "9A", "9B", "10A", "11A", "12A"];
const gradeLevels = ["All", "5", "6", "7", "8", "9", "10", "11", "12"];
const statusFilters = ["All", "At risk", "Fees overdue", "Excellent"];

const inputCls =
  "h-9.5 w-full rounded-xl border border-line bg-white px-3 text-[13px] text-ink outline-none transition-all focus:border-pine-400 focus:ring-4 focus:ring-pine-100";

function behaviorTone(b: Student["behavior"]) {
  return b === "Excellent" ? "green" : b === "Good" ? "blue" : b === "Fair" ? "amber" : "red";
}

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
function toStudent(r: any): Student {
  return {
    id: r.id, name: r.name, grade: r.grade, gender: r.gender, gpa: Number(r.gpa),
    attendance: r.attendance, risk: r.risk,
    riskReasons: JSON.parse(r.riskReasons || "[]") as string[],
    balance: r.balance, guardian: r.guardian, guardianPhone: r.guardianPhone,
    blood: r.blood, allergy: r.allergy, behavior: r.behavior, joined: r.joined,
    trend: Array.from({ length: 8 }, (_, i) => Math.max(2, Math.min(5, Number(r.gpa) + Math.sin(i * 1.3) * 0.18))),
    docs: ["Birth certificate.pdf", "Enrollment form.pdf", "Medical record.pdf"],
    notes: [],
  };
}

const emptyForm = {
  name: "", grade: "7A", gender: "M", guardian: "", guardianPhone: "",
  blood: "O+", allergy: "None", balance: "0",
};

export default function StudentsPage() {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [list, setList] = useState<Student[]>([]);
  const [classOptions, setClassOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [grade, setGrade] = useState("All");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [profile, setProfile] = useState<Student | null>(null);
  const [qr, setQr] = useState<Student | null>(null);

  // create modal
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/students")
      .then((r) => r.json())
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      .then((d) => setList(((d.students ?? []) as any[]).map(toStudent)))
      .catch(() => toast({ title: "Could not load students", tone: "error" }))
      .finally(() => setLoading(false));
    fetch("/api/classes")
      .then((r) => r.json())
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      .then((d) => {
        const ids = ((d.classes ?? []) as { id: string }[])
          .map((c) => c.id)
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
        setClassOptions(ids);
        if (ids.length > 0) {
          setForm((f) => ({ ...f, grade: ids.includes(f.grade) ? f.grade : ids[0] }));
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return list.filter((st) => {
      if (s && !(`${st.name} ${st.id} ${st.grade} ${st.guardian}`.toLowerCase().includes(s))) return false;
      if (grade !== "All" && !st.grade.startsWith(grade)) return false;
      if (status === "At risk" && st.risk < 30) return false;
      if (status === "Fees overdue" && st.balance === 0) return false;
      if (status === "Excellent" && st.behavior !== "Excellent") return false;
      return true;
    });
  }, [list, q, grade, status]);

  const allChecked = filtered.length > 0 && filtered.every((s) => selected.has(s.id));
  const toggleAll = () => setSelected(allChecked ? new Set() : new Set(filtered.map((s) => s.id)));
  const toggle = (id: string) =>
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });

  const exportExcel = () => {
    downloadCSV("students.csv", [
      ["ID", "Name", "Class", "Guardian", "Phone", "GPA", "Attendance %", "Balance UZS", "Behavior"],
      ...filtered.map((s) => [s.id, s.name, s.grade, s.guardian, s.guardianPhone, s.gpa, s.attendance, s.balance, s.behavior]),
    ]);
    toast({ title: "Export ready", desc: `${filtered.length} students → students.csv`, tone: "success" });
  };

  const importExcel = (f: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const lines = String(reader.result).split(/\r?\n/).filter(Boolean);
      let added = 0;
      for (const line of lines.slice(1)) {
        const [name, klass] = line.split(/[,;]/).map((x) => x?.trim().replace(/^"|"$/g, ""));
        if (!name || name.length < 3) continue;
        const res = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, grade: klass || "7A", guardian: "Imported", guardianPhone: "+998 90 000 0000" }),
        });
        if (res.ok) {
          const d = await res.json();
          setList((l) => [toStudent(d.student), ...l]);
          added++;
        }
      }
      toast(added
        ? { title: `Imported ${added} students`, desc: "Saved to the database", tone: "success" }
        : { title: "Nothing imported", desc: "Check the file format (Name, Class)", tone: "warn" });
    };
    reader.readAsText(f);
  };

  const createStudent = async () => {
    setFormError(null);
    if (form.name.trim().length < 3) { setFormError("Student name must be at least 3 characters"); return; }
    if (!form.guardian.trim()) { setFormError("Guardian name is required"); return; }
    setSaving(true);
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, balance: parseAmount(form.balance) }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setFormError(data.error ?? "Could not save the student"); return; }
    setList((l) => [toStudent(data.student), ...l]);
    setAdding(false);
    setForm(emptyForm);
    toast({ title: "Student enrolled 🎉", desc: `${data.student.name} · Class ${data.student.grade} · ${data.student.id}`, tone: "success" });
  };

  return (
    <>
      <PageHead
        title="Students"
        sub={loading
          ? "Loading directory…"
          : `${list.length} enrolled · ${list.filter((s) => s.risk >= 30).length} need attention · ${list.filter((s) => s.balance > 0).length} with fee balance`}
        actions={
          <>
            <input ref={fileRef} type="file" accept=".csv,.xlsx,.txt" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) importExcel(f); e.target.value = ""; }} />
            <Btn icon={Upload} onClick={() => fileRef.current?.click()}>Import Excel</Btn>
            <Btn icon={Download} onClick={exportExcel}>Export Excel</Btn>
            <Btn variant="primary" icon={UserPlus} onClick={() => { setAdding(true); setFormError(null); }}>
              Add Student
            </Btn>
          </>
        }
      />

      {/* filters */}
      <div className="anim-rise mb-4 space-y-3 rounded-2xl border border-line bg-white p-4" style={{ animationDelay: "60ms" }}>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-56 flex-1">
            <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink/35" />
            <input value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Advanced search — name, ID, class, guardian…"
              className="h-9 w-full rounded-xl border border-line bg-paper/50 pl-8.5 text-[13px] outline-none transition-all focus:border-pine-400 focus:bg-white focus:ring-4 focus:ring-pine-100" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {statusFilters.map((s) => (
              <Chip key={s} active={status === s} onClick={() => setStatus(s)}>{s}</Chip>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {gradeLevels.map((g) => (
            <Chip key={g} active={grade === g} onClick={() => setGrade(g)}>{g === "All" ? "All grades" : `Grade ${g}`}</Chip>
          ))}
        </div>
      </div>

      {/* bulk bar */}
      {selected.size > 0 && (
        <div className="anim-pop sticky top-20 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-pine-800 bg-pine-900 px-4 py-2.5 text-white shadow-lift">
          <span className="text-[13px] font-bold">{selected.size} selected</span>
          <span className="h-4 w-px bg-white/20" />
          {[
            { label: "Export", fn: exportExcel },
            { label: "Message guardians", fn: () => toast({ title: `Message queued to ${selected.size} guardians`, tone: "success" }) },
            { label: "Promote", fn: () => { toast({ title: `${selected.size} students promoted`, tone: "success" }); setSelected(new Set()); } },
            { label: "Transfer", fn: () => toast({ title: "Transfer workflow started", tone: "info" }) },
          ].map((b) => (
            <button key={b.label} onClick={b.fn} className="rounded-lg px-2.5 py-1 text-[12px] font-bold text-pine-100 transition-colors hover:bg-white/12 hover:text-white">
              {b.label}
            </button>
          ))}
          <button onClick={() => setSelected(new Set())} className="ml-auto text-[11px] font-bold text-pine-300 hover:text-white">Clear</button>
        </div>
      )}

      {/* table */}
      <div className="anim-rise overflow-hidden rounded-2xl border border-line bg-white" style={{ animationDelay: "120ms" }}>
        {loading ? (
          <div className="space-y-2 p-4">
            {[...Array(8)].map((_, i) => <div key={i} className="shimmer h-11 rounded-xl" style={{ animationDelay: `${i * 90}ms` }} />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left">
              <thead>
                <tr className="border-b border-line bg-paper/60 font-mono text-[9.5px] font-bold tracking-[0.12em] text-ink/40 uppercase">
                  <th className="px-4 py-3">
                    <input type="checkbox" checked={allChecked} onChange={toggleAll} className="h-3.5 w-3.5 accent-pine-700" />
                  </th>
                  <th className="px-2 py-3">Student</th>
                  <th className="px-2 py-3">Class</th>
                  <th className="px-2 py-3">Guardian</th>
                  <th className="px-2 py-3">Attendance</th>
                  <th className="px-2 py-3">GPA</th>
                  <th className="px-2 py-3">Fees</th>
                  <th className="px-2 py-3">Behavior</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}
                    className={`group cursor-pointer border-b border-line/60 transition-colors duration-150 last:border-0 hover:bg-pine-50/70 ${selected.has(s.id) ? "bg-gold-50/60" : ""}`}
                    onClick={() => setProfile(s)}>
                    <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" checked={selected.has(s.id)} onChange={() => toggle(s.id)} className="h-3.5 w-3.5 accent-pine-700" />
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={s.name} size={32} />
                        <div>
                          <p className="text-[13px] leading-tight font-bold text-ink group-hover:text-pine-900">{s.name}</p>
                          <p className="font-mono text-[9.5px] text-ink/35">{s.id} · joined {s.joined}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-2.5"><Badge tone="dark">{s.grade}</Badge></td>
                    <td className="px-2 py-2.5">
                      <p className="text-[12px] font-semibold text-ink/70">{s.guardian}</p>
                      <p className="flex items-center gap-1 font-mono text-[9.5px] text-ink/35"><Phone size={9} /> {s.guardianPhone}</p>
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="flex items-center gap-2">
                        <Bar value={s.attendance} h={5} className="w-14"
                          color={s.attendance >= 92 ? "var(--color-pine-500)" : s.attendance >= 85 ? "var(--color-gold-500)" : "var(--color-coral-500)"} />
                        <span className="font-mono text-[11px] font-bold text-ink/60 tabular">{s.attendance}%</span>
                      </div>
                    </td>
                    <td className="px-2 py-2.5"><Badge tone={scoreTone(s.gpa)}>{s.gpa.toFixed(1)}</Badge></td>
                    <td className="px-2 py-2.5">
                      {s.balance === 0 ? <Badge tone="green">Clear</Badge>
                        : <span className="font-mono text-[11px] font-bold text-coral-600 tabular">{fmtUZS(s.balance)}</span>}
                    </td>
                    <td className="px-2 py-2.5"><Badge tone={behaviorTone(s.behavior)}>{s.behavior}</Badge></td>
                    <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1 opacity-60 transition-opacity group-hover:opacity-100">
                        <button title="QR code" onClick={() => setQr(s)}
                          className="rounded-lg p-1.5 text-ink/45 transition-all hover:scale-110 hover:bg-pine-100 hover:text-pine-800">
                          <ScanLine size={15} />
                        </button>
                        <button title="Open profile" onClick={() => setProfile(s)}
                          className="rounded-lg p-1.5 text-ink/45 transition-all hover:scale-110 hover:bg-pine-100 hover:text-pine-800">
                          <Users size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={9} className="px-4 py-10 text-center text-xs text-ink/40">No students match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-line bg-paper/40 px-4 py-2.5">
          <p className="font-mono text-[10.5px] text-ink/45">Showing {filtered.length} of {list.length}</p>
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-ink/50">
            <ShieldCheck size={12} className="text-pine-600" /> Synced with ministry registry
          </span>
        </div>
      </div>

      {/* create modal */}
      <Modal open={adding} onClose={() => setAdding(false)} title="Enroll New Student" width="max-w-xl">
        {formError && (
          <div className="anim-pop mb-3 flex items-start gap-2 rounded-xl border border-coral-200 bg-coral-50 px-3 py-2.5">
            <X size={14} className="mt-0.5 shrink-0 text-coral-500" />
            <p className="text-[12px] font-semibold text-coral-700">{formError}</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Full name *</span>
            <input className={inputCls} placeholder="e.g. Aziz Karimov" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Class *</span>
            <select className={inputCls} value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>
              {classOptions.length > 0
                ? classOptions.map((s) => <option key={s}>{s}</option>)
                : sections.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Gender</span>
            <select className={inputCls} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="M">Male</option><option value="F">Female</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Guardian *</span>
            <input className={inputCls} placeholder="Parent / legal guardian" value={form.guardian}
              onChange={(e) => setForm({ ...form, guardian: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Guardian phone *</span>
            <input className={inputCls} placeholder="+998 90 123 45 67" value={form.guardianPhone}
              onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Blood type</span>
            <select className={inputCls} value={form.blood} onChange={(e) => setForm({ ...form, blood: e.target.value })}>
              {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((b) => <option key={b}>{b}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Allergies</span>
            <input className={inputCls} placeholder="None" value={form.allergy}
              onChange={(e) => setForm({ ...form, allergy: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Opening balance (so'm)</span>
            <MoneyInput className={inputCls} value={form.balance}
              onChange={(v) => setForm({ ...form, balance: v })} />
          </label>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Btn onClick={() => setAdding(false)}>Cancel</Btn>
          <Btn variant="primary" icon={saving ? Loader2 : UserPlus} onClick={createStudent} disabled={saving}>
            {saving ? "Saving…" : "Enroll student"}
          </Btn>
        </div>
      </Modal>

      {/* QR modal */}
      <Modal open={!!qr} onClose={() => setQr(null)} title="Student QR Code" width="max-w-sm">
        {qr && (
          <div className="flex flex-col items-center text-center">
            <div className="rounded-2xl border-2 border-line p-3 shadow-sm"><QrCode seed={qr.id} size={150} /></div>
            <p className="mt-3 font-display text-base font-extrabold text-ink">{qr.name}</p>
            <p className="font-mono text-[11px] text-ink/45">{qr.id} · Class {qr.grade}</p>
            <p className="mt-2 max-w-60 text-[11.5px] text-ink/50">Scan at the gate, canteen or library — attendance is marked automatically.</p>
            <div className="mt-4 flex gap-2">
              <Btn icon={Download} onClick={() => toast({ title: "QR saved as PNG", tone: "success" })}>Download</Btn>
              <Btn variant="primary" icon={QrIcon} onClick={() => { toast({ title: "Sent to guardian's Telegram", tone: "success" }); setQr(null); }}>Send to parent</Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* profile modal */}
      <Modal open={!!profile} onClose={() => setProfile(null)} width="max-w-3xl">
        {profile && <StudentProfile s={profile} onClose={() => setProfile(null)} />}
      </Modal>
    </>
  );
}

/* ================= profile ================= */

function StudentProfile({ s, onClose }: { s: Student; onClose: () => void }) {
  const toast = useToast();
  const [tab, setTab] = useState("overview");
  const [notes, setNotes] = useState(s.notes);
  const [noteText, setNoteText] = useState("");

  const weeks = useMemo(() => {
    const base = s.attendance;
    return Array.from({ length: 4 }, (_, w) =>
      Array.from({ length: 6 }, (_, d) =>
        Math.max(0, Math.min(100, base + ((w * 7 + d * 13 + s.id.charCodeAt(4)) % 17) - 8))),
    );
  }, [s]);

  const payRows = payments.filter((p) => p.student === s.name);

  return (
    <div className="-m-5">
      <div className="chalk-bg flex flex-wrap items-center gap-4 rounded-t-2xl p-5 text-white">
        <Avatar name={s.name} size={56} ring />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-extrabold tracking-tight">{s.name}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-pine-200">
            <span className="font-mono">{s.id}</span> · Class {s.grade} · joined {s.joined}
            <Badge tone={s.risk >= 30 ? "red" : "green"}>{s.risk >= 30 ? "At risk" : "On track"}</Badge>
          </p>
        </div>
        <div className="text-center">
          <QrCode seed={s.id} size={64} />
          <p className="mt-1 font-mono text-[8.5px] tracking-widest text-pine-300 uppercase">Gate pass</p>
        </div>
        <button onClick={onClose} className="ml-1 self-start rounded-lg p-1.5 text-pine-300 transition-colors hover:bg-white/10 hover:text-white" aria-label="Close profile">
          <X size={17} />
        </button>
      </div>

      <div className="p-5">
        <div className="mb-4 grid grid-cols-3 gap-2 text-center">
          {[
            { l: "GPA", v: s.gpa.toFixed(1), c: "text-pine-700" },
            { l: "Attendance", v: `${s.attendance}%`, c: "text-lake-600" },
            { l: "Fee balance", v: s.balance ? fmtUZS(s.balance) : "Clear", c: s.balance ? "text-coral-600" : "text-pine-700" },
          ].map((x) => (
            <div key={x.l} className="rounded-xl border border-line bg-paper/50 py-2.5">
              <p className={`font-display text-lg font-extrabold ${x.c}`}>{x.v}</p>
              <p className="font-mono text-[9px] tracking-widest text-ink/40 uppercase">{x.l}</p>
            </div>
          ))}
        </div>

        <Tabs className="mb-4" active={tab} onChange={setTab}
          tabs={[
            { id: "overview", label: "Overview", icon: Users },
            { id: "attendance", label: "Attendance", icon: CalendarDays },
            { id: "grades", label: "Grades", icon: Award },
            { id: "payments", label: "Payments", icon: Wallet },
            { id: "docs", label: "Documents", icon: FileText },
            { id: "notes", label: "Notes", icon: StickyNote },
          ]} />

        {tab === "overview" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line p-4 transition-colors hover:border-pine-300">
              <p className="mb-2 font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Guardian</p>
              <p className="text-[13.5px] font-bold text-ink">{s.guardian}</p>
              <p className="mt-1 flex items-center gap-1.5 text-[12px] text-ink/55"><Phone size={12} /> {s.guardianPhone}</p>
              <Btn size="sm" className="mt-3" onClick={() => toast({ title: `Calling ${s.guardian}…`, tone: "info" })}>Call guardian</Btn>
            </div>
            <div className="rounded-xl border border-line p-4 transition-colors hover:border-coral-300">
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase"><HeartPulse size={12} className="text-coral-500" /> Medical</p>
              <p className="text-[12.5px] text-ink/70">Blood type <Badge tone="red">{s.blood}</Badge></p>
              <p className="mt-1.5 text-[12.5px] text-ink/70">Allergies: <span className="font-bold">{s.allergy}</span></p>
              <p className="mt-1.5 text-[11px] text-ink/40">Insurance valid until Aug 2026 · checkup passed Sep 2025</p>
            </div>
            <div className="rounded-xl border border-line p-4 sm:col-span-2">
              <p className="mb-2 font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Behavior & standing</p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={behaviorTone(s.behavior)}>{s.behavior}</Badge>
                <RiskMeter value={s.risk} />
                {s.riskReasons.map((r) => <Badge key={r} tone="amber">{r}</Badge>)}
              </div>
            </div>
          </div>
        )}

        {tab === "attendance" && (
          <div>
            <p className="mb-2 font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Last 4 weeks</p>
            <Heat rows={weeks} rowLabels={["W1", "W2", "W3", "W4"]} colLabels={["M", "T", "W", "T", "F", "S"]}
              colorFor={(v) => v >= 100 ? "var(--color-pine-500)" : v >= 60 ? "var(--color-gold-300)" : "var(--color-coral-300)"} />
            <p className="mt-3 text-[12px] text-ink/55">Legend: <span className="font-bold text-pine-700">present</span> · <span className="font-bold text-gold-700">partial</span> · <span className="font-bold text-coral-600">missed</span></p>
          </div>
        )}

        {tab === "grades" && (
          <div>
            <div className="mb-3 flex items-center gap-3 rounded-xl border border-line p-3">
              <Spark data={s.trend} w={140} h={40} color="var(--color-pine-500)" />
              <div>
                <p className="text-[12px] font-bold text-ink">8-term trend</p>
                <p className="text-[11px] text-ink/50">{s.trend[7] >= s.trend[0] ? "Improving" : "Declining"} · {s.trend[0].toFixed(1)} → {s.trend[7].toFixed(1)}</p>
              </div>
            </div>
            {["Mathematics", "English", "Physics", "History", "IT & CS"].map((sub, i) => {
              const score = Math.max(2, Math.min(5, s.gpa + ((i * 37 + s.id.charCodeAt(5)) % 11) / 10 - 0.5));
              return (
                <div key={sub} className="flex items-center justify-between border-b border-line/60 py-2 last:border-0">
                  <span className="text-[13px] font-semibold text-ink/75">{sub}</span>
                  <div className="flex items-center gap-3">
                    <Spark data={s.trend.map((t) => Math.max(2, t + ((i * 13) % 7) / 10 - 0.3))} w={70} h={20} fill={false}
                      color={score >= 4 ? "var(--color-pine-500)" : "var(--color-coral-500)"} />
                    <Badge tone={scoreTone(score)}>{score.toFixed(1)}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "payments" && (
          <div>
            {payRows.length ? payRows.map((p) => (
              <div key={p.id} className="flex items-center justify-between border-b border-line/60 py-2.5 last:border-0">
                <div>
                  <p className="text-[13px] font-bold text-ink">{p.item}</p>
                  <p className="font-mono text-[10px] text-ink/40">{p.invoice} · {p.method} · {p.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12.5px] font-bold tabular">{fmtUZS(p.amount)}</span>
                  <Badge tone={p.status === "paid" ? "green" : p.status === "pending" ? "amber" : "red"}>{p.status}</Badge>
                </div>
              </div>
            )) : (
              <div className="rounded-xl border border-line p-4">
                <div className="flex items-center justify-between py-1">
                  <span className="text-[13px] font-semibold text-ink/75">October tuition</span>
                  <div className="flex items-center gap-2"><span className="font-mono text-[12px] font-bold">1,500,000 so'm</span><Badge tone={s.balance ? "red" : "green"}>{s.balance ? "unpaid" : "paid"}</Badge></div>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-[13px] font-semibold text-ink/75">September tuition</span>
                  <div className="flex items-center gap-2"><span className="font-mono text-[12px] font-bold">1,500,000 so'm</span><Badge tone="green">paid</Badge></div>
                </div>
              </div>
            )}
            <Btn className="mt-3" icon={Wallet} onClick={() => toast({ title: "Payment link sent to guardian", desc: "Click · Payme · Card", tone: "success" })}>
              Request payment
            </Btn>
          </div>
        )}

        {tab === "docs" && (
          <div className="space-y-2">
            {s.docs.map((d) => (
              <div key={d} className="group flex items-center gap-3 rounded-xl border border-line p-3 transition-all hover:border-pine-300 hover:bg-pine-50/50">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-coral-50 text-coral-600"><FileText size={16} /></span>
                <div className="flex-1">
                  <p className="text-[13px] font-bold text-ink">{d}</p>
                  <p className="font-mono text-[9.5px] text-ink/40">PDF · uploaded at enrollment</p>
                </div>
                <Btn size="sm" icon={Download} onClick={() => toast({ title: `Downloading ${d}`, tone: "info" })}>Get</Btn>
              </div>
            ))}
            <Btn icon={Upload} onClick={() => toast({ title: "Upload dialog opened", tone: "info" })}>Upload document</Btn>
          </div>
        )}

        {tab === "notes" && (
          <div>
            <div className="space-y-2">
              {[{ by: "Feruza K.", text: "Strong term in Mathematics. Keep encouraging participation in olympiads.", date: "Oct 10" }, ...notes].map((n, i) => (
                <div key={i} className="rounded-xl border border-line bg-paper/50 p-3">
                  <p className="text-[12.5px] text-ink/75">{n.text}</p>
                  <p className="mt-1 font-mono text-[9.5px] text-ink/40">{n.by} · {n.date}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={noteText} onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add an internal note…"
                className="h-9 flex-1 rounded-xl border border-line bg-white px-3 text-[13px] outline-none focus:border-pine-400 focus:ring-4 focus:ring-pine-100" />
              <Btn variant="primary" onClick={() => {
                if (!noteText.trim()) return;
                setNotes((n) => [{ by: "You", text: noteText.trim(), date: "Just now" }, ...n]);
                setNoteText("");
                toast({ title: "Note saved", tone: "success" });
              }}>Save</Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
