"use client";
import { useState } from "react";
import {
  Award, BarChart3, ClipboardCheck, Clock, Download, FileText, Presentation,
  Settings2, Sparkles, Trash2, Users, Wallet,
} from "lucide-react";
import { reportCatalog } from "@/data/mock";
import { Badge, Btn, Chip, PageHead, Reveal, downloadCSV, useToast } from "@/components/ui";

const iconMap: Record<string, typeof Users> = {
  attendance: ClipboardCheck, finance: Wallet, grades: Award,
  teacher: Presentation, student: Users, custom: Settings2,
};
const toneMap: Record<string, string> = {
  attendance: "bg-pine-50 text-pine-700", finance: "bg-gold-50 text-gold-700",
  grades: "bg-lake-50 text-lake-700", teacher: "bg-coral-50 text-coral-600",
  student: "bg-lake-50 text-lake-700", custom: "bg-pine-50 text-pine-700",
};

const sampleRows: Record<string, (string | number)[][]> = {
  attendance: [["Class", "Present %"], ["5A", 96], ["5B", 97], ["6A", 95], ["7A", 96], ["8B", 89], ["11A", 96]],
  finance: [["Month", "Revenue M so'm"], ["Aug", 208], ["Sep", 247], ["Oct", 263]],
  grades: [["Class", "Average"], ["7A", 4.4], ["8B", 3.7], ["11A", 4.5]],
  teacher: [["Teacher", "Rating", "Load"], ["Rustam Abdullayev", 4.8, 24], ["Dilbar Xusanova", 4.9, 26]],
  student: [["Student", "GPA", "Attendance"], ["Dilnoza Rashidova", 4.9, 99], ["Aziz Karimov", 4.7, 97]],
  custom: [["Metric", "Value"], ["Attendance rate", 91], ["Average grade", 4.1], ["Collection rate", 91]],
};

export default function ReportsPage() {
  const toast = useToast();
  const [module, setModule] = useState("Attendance report");
  const [range, setRange] = useState("This term");
  const [format, setFormat] = useState("Excel");
  const [metrics, setMetrics] = useState<string[]>(["Averages", "Trends"]);
  const [progress, setProgress] = useState<number | null>(null);
  const [recent, setRecent] = useState([
    { name: "September attendance.pdf", size: "1.2 MB", date: "Oct 01" },
    { name: "Q1 financial summary.xlsx", size: "860 KB", date: "Sep 30" },
  ]);

  const generate = () => {
    setProgress(0);
    const iv = setInterval(() => {
      setProgress((p) => {
        if (p === null || p >= 100) { clearInterval(iv); return null; }
        return p + 12;
      });
    }, 130);
    setTimeout(() => {
      clearInterval(iv);
      setProgress(null);
      const fname = `${module.toLowerCase().replace(/\s+/g, "-")}.${format === "CSV" ? "csv" : format === "PDF" ? "pdf" : "xlsx"}`;
      if (format === "CSV") {
        const match = reportCatalog.find((r) => r.name === module);
        const rows = (match && sampleRows[match.icon]) || sampleRows.custom;
        downloadCSV(fname, [["Report", module], ["Range", range], ...rows]);
      }
      setRecent((r) => [{ name: fname, size: `${(Math.random() * 2 + 0.4).toFixed(1)} MB`, date: "Just now" }, ...r]);
      toast({ title: `${module} ready`, desc: `${format} · ${range} · delivered to your email too`, tone: "success" });
    }, 1500);
  };

  const exportAs = (name: string, icon: string, fmt: string) => {
    if (fmt === "CSV") {
      downloadCSV(`${name.toLowerCase().replace(/\s+/g, "-")}.csv`, sampleRows[icon] ?? sampleRows.custom);
    }
    toast({ title: `${name} — ${fmt}`, desc: fmt === "CSV" ? "Downloaded" : "Preparing download…", tone: "success" });
  };

  const allMetrics = ["Averages", "Trends", "Distribution", "Top 10", "At-risk"];

  return (
    <>
      <PageHead title="Reports" sub="Attendance, finance, grades and custom builds — PDF, Excel or CSV in one click" />

      {/* custom builder */}
      <Reveal>
        <div className="mb-6 overflow-hidden rounded-2xl border border-pine-300 bg-white shadow-sm">
          <div className="chalk-bg flex items-center gap-2.5 px-5 py-3.5 text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-400 text-pine-950"><Settings2 size={15} /></span>
            <div>
              <h3 className="font-display text-[15px] font-bold">Custom Report Builder</h3>
              <p className="font-mono text-[9px] tracking-widest text-pine-300 uppercase">Pick a module · choose metrics · export</p>
            </div>
            <Badge tone="amber"><Sparkles size={10} /> AI-narrated summaries included</Badge>
          </div>
          <div className="grid gap-4 p-5 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1.5 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Module</span>
              <select value={module} onChange={(e) => setModule(e.target.value)}
                className="h-9.5 w-full rounded-xl border border-line bg-white px-3 text-[13px] font-semibold outline-none transition-all focus:border-pine-400 focus:ring-4 focus:ring-pine-100">
                {reportCatalog.map((r) => <option key={r.id}>{r.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Date range</span>
              <select value={range} onChange={(e) => setRange(e.target.value)}
                className="h-9.5 w-full rounded-xl border border-line bg-white px-3 text-[13px] font-semibold outline-none transition-all focus:border-pine-400 focus:ring-4 focus:ring-pine-100">
                {["Today", "This week", "This month", "This term", "Year to date"].map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Format</span>
              <select value={format} onChange={(e) => setFormat(e.target.value)}
                className="h-9.5 w-full rounded-xl border border-line bg-white px-3 text-[13px] font-semibold outline-none transition-all focus:border-pine-400 focus:ring-4 focus:ring-pine-100">
                {["PDF", "Excel", "CSV"].map((f) => <option key={f}>{f}</option>)}
              </select>
            </label>
            <div className="flex items-end">
              <Btn variant="gold" size="lg" icon={BarChart3} className="w-full" onClick={generate} disabled={progress !== null}>
                {progress !== null ? `Building… ${Math.min(100, progress)}%` : "Generate report"}
              </Btn>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 px-5 pb-4">
            <span className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Metrics</span>
            {allMetrics.map((m) => (
              <Chip key={m} active={metrics.includes(m)}
                onClick={() => setMetrics((l) => (l.includes(m) ? l.filter((x) => x !== m) : [...l, m]))}>
                {m}
              </Chip>
            ))}
          </div>
          {progress !== null && (
            <div className="h-1 w-full bg-ink/8">
              <div className="h-full bg-gold-500 transition-all duration-150" style={{ width: `${Math.min(100, progress)}%` }} />
            </div>
          )}
        </div>
      </Reveal>

      <div className="grid gap-5 xl:grid-cols-3">
        {/* catalog */}
        <div className="grid gap-4 sm:grid-cols-2 xl:col-span-2">
          {reportCatalog.map((r, i) => {
            const Icon = iconMap[r.icon];
            return (
              <Reveal key={r.id} delay={i * 45}>
                <div className="group lift flex h-full flex-col rounded-2xl border border-line bg-white p-4 hover:border-pine-300">
                  <div className="flex items-start gap-3">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${toneMap[r.icon]}`}>
                      <Icon size={17} />
                    </span>
                    <div>
                      <p className="font-display text-[14.5px] font-extrabold text-ink">{r.name}</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-ink/50">{r.desc}</p>
                    </div>
                  </div>
                  <div className="mt-auto flex gap-1.5 pt-4">
                    {r.formats.map((f) => (
                      <Btn key={f} size="sm" variant={f === "PDF" ? "primary" : "outline"} icon={f === "PDF" ? FileText : Download}
                        className="flex-1" onClick={() => exportAs(r.name, r.icon, f)}>
                        {f}
                      </Btn>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* recent */}
        <Reveal delay={100}>
          <div className="rounded-2xl border border-line bg-white">
            <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
              <Clock size={16} className="text-pine-600" />
              <h3 className="font-display text-[15px] font-bold text-ink">Recently Generated</h3>
            </div>
            <div className="p-3">
              {recent.map((f, i) => (
                <div key={i} className="group flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-pine-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-coral-50 text-coral-600">
                    {f.name.endsWith(".pdf") ? <FileText size={15} /> : <BarChart3 size={15} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-bold text-ink">{f.name}</p>
                    <p className="font-mono text-[9.5px] text-ink/40">{f.size} · {f.date}</p>
                  </div>
                  <button onClick={() => toast({ title: `Downloading ${f.name}`, tone: "info" })}
                    className="rounded-lg p-1.5 text-ink/35 transition-all hover:scale-110 hover:bg-pine-100 hover:text-pine-800">
                    <Download size={14} />
                  </button>
                  <button onClick={() => setRecent((r) => r.filter((_, j) => j !== i))}
                    className="rounded-lg p-1.5 text-ink/35 transition-all hover:scale-110 hover:bg-coral-50 hover:text-coral-600">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {recent.length === 0 && <p className="py-6 text-center text-xs text-ink/40">Nothing here yet — generate your first report.</p>}
            </div>
            <div className="mx-4 mb-4 rounded-xl bg-pine-50 p-3 text-[11px] leading-snug font-semibold text-pine-800">
              <Sparkles size={12} className="mr-1 inline" />
              Pro tip: schedule any report to email every Monday 07:30 — ask the AI Studio to set it up.
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}
