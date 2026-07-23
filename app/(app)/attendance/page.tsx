"use client";

import { useMemo, useState } from "react";
import { BellRing, Check, CheckCircle2, Clock3, Download, Filter, QrCode, RotateCcw, Save, Search, UserX } from "lucide-react";
import { AttendanceChart } from "@/components/charts";
import { Badge, Button, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";
import { students } from "@/lib/data";
import { cn, initials } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";

type AttendanceStatus = "Present" | "Late" | "Absent" | "Excused";

const statusStyles: Record<AttendanceStatus, string> = {
  Present: "border-emerald-200 bg-emerald-50 text-success",
  Late: "border-amber-200 bg-amber-50 text-warning",
  Absent: "border-red-200 bg-red-50 text-danger",
  Excused: "border-slate-200 bg-slate-100 text-slate-700"
};

const roster = students.map((student, index) => ({
  ...student,
  seat: `R${Math.floor(index / 2) + 1}-${index + 1}`,
  lastSeen: ["08:24", "08:41", "Not checked in", "09:08", "08:18"][index] ?? "08:30",
  status: (["Present", "Late", "Absent", "Late", "Present"][index] ?? "Present") as AttendanceStatus
}));

export default function Page() {
  const [records, setRecords] = useState(roster);
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);

  const filtered = records.filter((record) => `${record.name} ${record.group} ${record.guardian}`.toLowerCase().includes(query.toLowerCase()));
  const counts = useMemo(() => ({
    Present: records.filter((record) => record.status === "Present").length,
    Late: records.filter((record) => record.status === "Late").length,
    Absent: records.filter((record) => record.status === "Absent").length,
    Excused: records.filter((record) => record.status === "Excused").length
  }), [records]);

  const markAll = (status: AttendanceStatus) => {
    setRecords((items) => items.map((item) => ({ ...item, status })));
    setSaved(false);
  };

  const markStudent = (email: string, status: AttendanceStatus) => {
    setRecords((items) => items.map((item) => item.email === email ? { ...item, status } : item));
    setSaved(false);
  };

  const handleSave = () => {
    setShowSaveModal(true);
  };

  const confirmSave = () => {
    setSaved(true);
    setShowSaveModal(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Attendance control"
        title="Attendance"
        description="Take roll call, mark bulk attendance, trigger parent alerts, scan QR check-ins and export reports from one reliable classroom workflow."
        actions={<><Button variant="ghost"><Download className="h-4 w-4" /> Export</Button><Button><Save className="h-4 w-4" /> Save attendance</Button></>}
      />
      <Card className="grid gap-3 p-4 md:grid-cols-4">
        {[
          ["Session", "Grade 8A · Math", "Current class"],
          ["Check-in window", "08:10 - 08:40", "Auto closes in 12 min"],
          ["Alerts", "7 absent today", "Parent notifications queued"],
          ["Compliance", "94.2%", "Weekly target reached"]
        ].map(([label, value, meta]) => (
          <div key={label as string} className="rounded-xl border border-border bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label as string}</p>
            <p className="mt-2 text-2xl font-semibold tracking-normal">{value as string}</p>
            <p className="mt-2 text-sm text-muted">{meta as string}</p>
          </div>
        ))}
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Present" value={`${counts.Present}`} icon={CheckCircle2} tone="good" detail="Checked in" trend="+2.1%" />
        <Stat label="Late" value={`${counts.Late}`} icon={Clock3} tone="warn" detail="Needs punctuality note" trend="-8" />
        <Stat label="Absent" value={`${counts.Absent}`} icon={UserX} tone="bad" detail="Parent alerts ready" trend="+3" />
        <Stat label="Excused" value={`${counts.Excused}`} icon={CheckCircle2} detail="Approved reasons" trend="OK" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[.86fr_1.14fr]">
        <Card className="p-5">
          <SectionTitle title="Weekly Attendance" action="Report" />
          <div className="h-[300px]"><AttendanceChart /></div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              ["QR check-in", QrCode, "Enabled"],
              ["Auto alerts", BellRing, "Ready"],
              ["Compliance", Check, "94.2%"]
            ].map(([label, Icon, value]) => (
              <div key={label as string} className="rounded-xl border border-border bg-slate-50 p-3">
                <Icon className="mb-2 h-4 w-4 text-primary" />
                <p className="text-xs text-muted">{label as string}</p>
                <p className="text-sm font-semibold">{value as string}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Quick Attendance" action="Send alerts" />
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex h-11 min-w-[280px] flex-1 items-center gap-2 rounded-xl border border-border bg-slate-50 px-3 shadow-inner">
              <Search className="h-4 w-4 text-muted" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} className="flex-1 bg-transparent text-sm outline-none" placeholder="Search class roster..." />
            </div>
            <Button variant="ghost"><Filter className="h-4 w-4" /> Grade 8A</Button>
            <Button variant="ghost" onClick={() => markAll("Present")}><Check className="h-4 w-4" /> Mark all present</Button>
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-white">
            <div className="grid grid-cols-[1fr_110px_110px_260px] border-b border-border bg-slate-50 px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <span>Student</span><span>Seat</span><span>Last seen</span><span>Status</span>
            </div>
            <div className="divide-y divide-border">
              {filtered.map((record) => (
                <div key={record.email} className="grid grid-cols-[1fr_110px_110px_260px] items-center gap-3 px-4 py-3 text-sm transition hover:bg-blue-50/35">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white font-semibold shadow-sm">{initials(record.name)}</div>
                    <div>
                      <p className="font-semibold">{record.name}</p>
                      <p className="text-xs text-muted">{record.group} · {record.guardian}</p>
                    </div>
                  </div>
                  <Badge>{record.seat}</Badge>
                  <span className="text-muted">{record.lastSeen}</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(["Present", "Late", "Absent", "Excused"] as AttendanceStatus[]).map((status) => (
                      <button
                        key={status}
                        onClick={() => markStudent(record.email, status)}
                        className={cn(
                          "rounded-lg border px-2 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5",
                          record.status === status ? statusStyles[status] : "border-border bg-white text-muted hover:bg-slate-50"
                        )}
                      >
                        {status.slice(0, 1)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-slate-50 p-3 text-sm">
            <span className="text-muted">{saved ? "Attendance saved. Parent notifications queued." : "Unsaved attendance changes"}</span>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => { setRecords(roster); setSaved(false); }}><RotateCcw className="h-4 w-4" /> Reset</Button>
              <Button onClick={handleSave}><Save className="h-4 w-4" /> Save</Button>
            </div>
          </div>
        </Card>
      </div>
      <Modal open={showSaveModal} onClose={() => setShowSaveModal(false)} title="Confirm Attendance Save">
        <div className="space-y-3 text-sm">
          <p>You are about to save attendance for <strong>Grade 8A · Math</strong>.</p>
          <p>Present: {counts.Present} · Late: {counts.Late} · Absent: {counts.Absent} · Excused: {counts.Excused}</p>
          <p>Parent notifications will be queued for absent and late students.</p>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setShowSaveModal(false)}>Cancel</Button>
          <Button onClick={confirmSave}>Confirm & Save</Button>
        </div>
      </Modal>
    </div>
  );
}
