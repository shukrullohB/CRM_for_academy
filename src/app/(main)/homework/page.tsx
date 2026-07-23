"use client";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  BookOpenCheck, CheckCircle2, Download, Eye, FileText, Hourglass, Loader2,
  Paperclip, Plus, RefreshCw, Send, Sparkles, Timer, Upload, X,
} from "lucide-react";
import type { Homework } from "@/data/mock";
import { Avatar, Badge, Bar, Btn, Chip, Modal, PageHead, Reveal, Tabs, fmtUZS, useToast } from "@/components/ui";

type HomeworkRow = Homework & { dbId: number };

const subjects = ["Mathematics", "English", "Physics", "Chemistry", "IT & CS", "History", "Biology"];
const difficulties = ["Foundation", "Core", "Challenge"];
const inputCls =
  "h-9.5 w-full rounded-xl border border-line bg-white px-3 text-[13px] text-ink outline-none transition-all focus:border-pine-400 focus:ring-4 focus:ring-pine-100";

const aiTemplates: Record<string, string[]> = {
  Mathematics: [
    "Solve: 3x − 7 = 2x + 5. Show every step and verify your answer.",
    "A rectangle's length is 4 cm more than its width. Its perimeter is 36 cm. Find both sides.",
    "Plot y = 2x − 3 for x ∈ [−3, 3]. Mark the intercepts.",
    "Explain in two sentences why dividing by zero is undefined.",
  ],
  English: [
    "Write 80–100 words describing your morning routine. Use at least 5 time linkers.",
    "Find 3 new adjectives in tonight's reading and use each in a sentence.",
    "Rewrite the dialogue between the two main characters in modern slang — keep the meaning.",
    "Record a 60-second voice note summarising chapter 4.",
  ],
  Physics: [
    "A 2 kg cart accelerates at 3 m/s². Calculate the net force and draw the force diagram.",
    "Why does a seatbelt reduce injury? Answer with Newton's first law in 3 sentences.",
    "Measure the height of a desk using free-fall timing. Show your method and error estimate.",
  ],
  "IT & CS": [
    "Write a loop that prints the first 15 Fibonacci numbers.",
    "Explain the difference between a list and a dictionary to a 10-year-old.",
    "Debug this snippet (attached) — list the 3 bugs you find.",
  ],
};
const defaultQuestions = [
  "Define the key terms from today's lesson in your own words.",
  "Complete exercise set B from the textbook (odd numbers only).",
  "Find one real-life example of today's topic and photograph it.",
  "Prepare 2 questions you still have — we'll open with them tomorrow.",
];

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
function toRow(r: any): HomeworkRow {
  return {
    id: `H-${r.id}`, dbId: r.id, title: r.title, subject: r.subject, klass: r.klass,
    due: r.due, dueIn: r.dueIn, submitted: r.submitted, total: r.total,
    status: r.status as Homework["status"], teacher: r.teacher, ai: !!r.ai,
    attachments: r.attachments ?? 0,
  };
}

function dueParts(iso: string) {
  if (!iso) return { due: "—", dueIn: "—" };
  const d = new Date(`${iso}T23:59:00`);
  const days = Math.round((d.getTime() - Date.now()) / 864e5);
  return {
    due: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    dueIn: days <= 0 ? "today" : `in ${days}d`,
  };
}

const fmtSize = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default function HomeworkPage() {
  const toast = useToast();
  const [tab, setTab] = useState("all");
  const [items, setItems] = useState<HomeworkRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [classCounts, setClassCounts] = useState<Record<string, number>>({ "7A": 26 });
  const [grading, setGrading] = useState<HomeworkRow | null>(null);

  // create modal
  const [creating, setCreating] = useState(false);
  const [cForm, setCForm] = useState({ title: "", subject: "Mathematics", klass: "7A", dueDate: "" });
  const [cFiles, setCFiles] = useState<File[]>([]);
  const [cError, setCError] = useState<string | null>(null);
  const [cSaving, setCSaving] = useState(false);

  // attachments modal
  const [attachFor, setAttachFor] = useState<HomeworkRow | null>(null);
  const [attachList, setAttachList] = useState<{ id: number; name: string; size: number; uploadedBy: string }[]>([]);
  const [attachLoading, setAttachLoading] = useState(false);
  const [viewing, setViewing] = useState<{ url: string; name: string } | null>(null);

  // AI generator
  const [gSubject, setGSubject] = useState("Mathematics");
  const [gClass, setGClass] = useState("7A");
  const [gTopic, setGTopic] = useState("Linear equations");
  const [gDiff, setGDiff] = useState("Core");
  const [gCount, setGCount] = useState(3);
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState<string[] | null>(null);

  useEffect(() => {
    fetch("/api/homework")
      .then((r) => r.json())
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      .then((d) => setItems(((d.homeworks ?? []) as any[]).map(toRow).reverse()))
      .catch(() => toast({ title: "Could not load homework", tone: "error" }))
      .finally(() => setLoading(false));
    fetch("/api/classes")
      .then((r) => r.json())
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      .then((d) => {
        const map: Record<string, number> = {};
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        ((d.classes ?? []) as any[]).forEach((c) => { map[c.id] = c.capacity; });
        if (Object.keys(map).length) setClassCounts(map);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = items.filter((h) =>
    tab === "all" ? true : tab === "grading" ? h.status === "grading" : tab === "open" ? h.status === "open" : h.status === "closed");

  const pickFiles = (files: FileList | null) => {
    if (!files) return;
    const next: File[] = [...cFiles];
    let rejected: string[] = [];
    Array.from(files).forEach((f) => {
      const isPdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name);
      if (!isPdf) { rejected = [...rejected, `“${f.name}” — only PDFs allowed`]; return; }
      if (f.size > 10 * 1024 * 1024) { rejected = [...rejected, `“${f.name}” — over 10 MB`]; return; }
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    });
    setCFiles(next);
    if (rejected.length) setCError(rejected.join(" · "));
  };

  const createHomework = async () => {
    setCError(null);
    if (cForm.title.trim().length < 4) { setCError("Title must be at least 4 characters"); return; }
    if (!cForm.dueDate) { setCError("Pick a due date"); return; }
    setCSaving(true);
    const fd = new FormData();
    fd.set("title", cForm.title.trim());
    fd.set("subject", cForm.subject);
    fd.set("klass", cForm.klass);
    const dp = dueParts(cForm.dueDate);
    fd.set("due", dp.due);
    fd.set("dueIn", dp.dueIn);
    fd.set("total", String(classCounts[cForm.klass] ?? 25));
    cFiles.forEach((f) => fd.append("files", f));

    const res = await fetch("/api/homework", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    setCSaving(false);
    if (!res.ok) { setCError(data.error ?? "Upload failed"); return; }
    setItems((l) => [toRow(data.homework), ...l]);
    setCreating(false);
    setCForm({ title: "", subject: "Mathematics", klass: "7A", dueDate: "" });
    setCFiles([]);
    toast({
      title: "Homework assigned 🎉",
      desc: `${data.homework.title} → ${data.homework.klass}${data.files?.length ? ` · ${data.files.length} PDF attachment${data.files.length > 1 ? "s" : ""}` : ""}`,
      tone: "success",
    });
  };

  const openAttachments = async (h: HomeworkRow) => {
    setAttachFor(h);
    setAttachList([]);
    setAttachLoading(true);
    try {
      const res = await fetch(`/api/homework-files?homeworkId=${h.dbId}`);
      const d = await res.json();
      setAttachList(d.files ?? []);
    } catch {
      toast({ title: "Could not load attachments", tone: "error" });
    } finally {
      setAttachLoading(false);
    }
  };

  const generate = () => {
    setGenerating(true);
    setDraft(null);
    setTimeout(() => {
      const bank = aiTemplates[gSubject] ?? defaultQuestions;
      setDraft(Array.from({ length: gCount }, (_, i) => bank[i % bank.length]));
      setGenerating(false);
    }, 1400);
  };

  const assignDraft = async () => {
    const fd = new FormData();
    fd.set("title", `${gTopic} — AI practice set (${gDiff.toLowerCase()})`);
    fd.set("subject", gSubject);
    fd.set("klass", gClass);
    fd.set("due", dueParts(new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10)).due);
    fd.set("dueIn", "in 3d");
    fd.set("total", String(classCounts[gClass] ?? 25));
    fd.set("ai", "true");
    const res = await fetch("/api/homework", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setItems((l) => [toRow(data.homework), ...l]);
      setDraft(null);
      toast({ title: "AI homework assigned", desc: `${gClass} notified · appears at the top of the list`, tone: "success" });
    } else {
      toast({ title: data.error ?? "Could not assign", tone: "error" });
    }
  };

  return (
    <>
      <PageHead
        title="Homework"
        sub={loading ? "Loading assignments…" : `${items.filter((h) => h.status === "grading").length} sets waiting for grading · ${items.filter((h) => h.status === "open").length} open`}
        actions={
          <Btn variant="primary" icon={Plus} onClick={() => { setCreating(true); setCError(null); }}>
            Assign Homework
          </Btn>
        }
      />

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Tabs className="mb-4" active={tab} onChange={setTab}
            tabs={[
              { id: "all", label: "All", count: items.length },
              { id: "grading", label: "Needs review", icon: Hourglass, count: items.filter((h) => h.status === "grading").length },
              { id: "open", label: "Open", count: items.filter((h) => h.status === "open").length },
              { id: "closed", label: "Closed", count: items.filter((h) => h.status === "closed").length },
            ]} />

          <div className="space-y-3">
            {loading && [...Array(4)].map((_, i) => <div key={i} className="shimmer h-24 rounded-2xl" />)}
            {!loading && filtered.map((h, i) => (
              <Reveal key={h.id} delay={i * 40}>
                <div className="group lift flex gap-3.5 rounded-2xl border border-line bg-white p-4 hover:border-pine-300">
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${
                    h.status === "grading" ? "bg-gold-100 text-gold-700" : h.status === "open" ? "bg-lake-100 text-lake-700" : "bg-pine-100 text-pine-700"
                  }`}>
                    <BookOpenCheck size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13.5px] font-bold text-ink">{h.title}</p>
                      {h.ai && <Badge tone="amber"><Sparkles size={9} /> AI</Badge>}
                    </div>
                    <p className="mt-0.5 text-[11px] text-ink/50">{h.subject} · Class {h.klass} · {h.teacher}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9.5px] font-bold ${
                        h.dueIn === "overdue" ? "bg-coral-50 text-coral-600" : h.dueIn === "done" ? "bg-pine-50 text-pine-700" : "bg-gold-50 text-gold-800"
                      }`}>
                        <Timer size={10} /> {h.due}
                      </span>
                      {h.attachments > 0 && (
                        <button onClick={() => openAttachments(h)}
                          className="flex items-center gap-1 rounded-full bg-lake-50 px-2 py-0.5 font-mono text-[9.5px] font-bold text-lake-700 transition-all hover:-translate-y-0.5 hover:bg-lake-100 hover:shadow-sm">
                          <Paperclip size={10} /> {h.attachments} PDF{h.attachments > 1 ? "s" : ""}
                        </button>
                      )}
                      <div className="ml-auto flex items-center gap-2">
                        <Bar value={h.total ? (h.submitted / h.total) * 100 : 0} h={5} className="w-24" color={h.submitted === h.total && h.total > 0 ? "var(--color-pine-500)" : "var(--color-lake-500)"} />
                        <span className="font-mono text-[10.5px] font-bold text-ink/60 tabular">{h.submitted}/{h.total}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col justify-center gap-1.5">
                    {h.status === "grading" && (
                      <Btn size="sm" variant="gold" icon={CheckCircle2} onClick={() => setGrading(h)}>Review</Btn>
                    )}
                    {h.status === "open" && (
                      <Btn size="sm" icon={Send} onClick={() => toast({ title: "Reminder sent", desc: `${h.total - h.submitted} students pinged`, tone: "success" })}>Remind</Btn>
                    )}
                    {h.status === "closed" && <Badge tone="green" dot>Done</Badge>}
                  </div>
                </div>
              </Reveal>
            ))}
            {!loading && filtered.length === 0 && (
              <p className="rounded-2xl border border-dashed border-line py-8 text-center text-xs text-ink/40">Nothing in this bucket.</p>
            )}
          </div>
        </div>

        {/* AI generator */}
        <Reveal delay={80}>
          <div className="sticky top-24 overflow-hidden rounded-2xl border border-gold-300 bg-white">
            <div className="chalk-bg flex items-center gap-2.5 px-5 py-3.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-400 text-pine-950"><Sparkles size={15} /></span>
              <div>
                <h3 className="font-display text-[15px] font-bold">AI Homework Generator</h3>
                <p className="font-mono text-[9px] tracking-widest text-pine-300 uppercase">Maktab AI · v2.4</p>
              </div>
            </div>
            <div className="space-y-3 p-5">
              <Field label="Subject">
                <select value={gSubject} onChange={(e) => setGSubject(e.target.value)} className={inputCls}>
                  {subjects.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Class">
                  <select value={gClass} onChange={(e) => setGClass(e.target.value)} className={inputCls}>
                    {Object.keys(classCounts).map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Questions">
                  <select value={gCount} onChange={(e) => setGCount(Number(e.target.value))} className={inputCls}>
                    {[2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Topic">
                <input value={gTopic} onChange={(e) => setGTopic(e.target.value)} className={inputCls} />
              </Field>
              <div>
                <p className="mb-1.5 font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Difficulty</p>
                <div className="flex gap-1.5">
                  {difficulties.map((d) => (
                    <Chip key={d} active={gDiff === d} onClick={() => setGDiff(d)}>{d}</Chip>
                  ))}
                </div>
              </div>

              <Btn variant="gold" size="lg" icon={Sparkles} className="w-full" onClick={generate} disabled={generating}>
                {generating ? "Crafting questions…" : "Generate homework"}
              </Btn>

              {generating && (
                <div className="space-y-2 rounded-xl border border-line p-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="shimmer h-3.5 rounded-full" style={{ width: `${90 - i * 18}%` }} />
                  ))}
                </div>
              )}

              {draft && (
                <div className="anim-pop rounded-xl border border-gold-300 bg-gold-50/70 p-3.5">
                  <p className="flex items-center justify-between text-[12px] font-extrabold text-ink">
                    {gTopic} — {gDiff}
                    <button onClick={generate} className="flex items-center gap-1 text-[10.5px] font-bold text-lake-600 hover:underline"><RefreshCw size={10} /> Remix</button>
                  </p>
                  <ol className="mt-2 space-y-1.5">
                    {draft.map((q, i) => (
                      <li key={i} className="flex gap-2 text-[11.5px] leading-snug text-ink/70">
                        <span className="font-mono font-extrabold text-gold-700">{i + 1}.</span> {q}
                      </li>
                    ))}
                  </ol>
                  <Btn variant="primary" size="sm" icon={Send} className="mt-3 w-full" onClick={assignDraft}>
                    Assign to {gClass}
                  </Btn>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>

      {/* create modal */}
      <Modal open={creating} onClose={() => setCreating(false)} title="Assign Homework" width="max-w-xl">
        {cError && (
          <div className="anim-pop mb-3 flex items-start gap-2 rounded-xl border border-coral-200 bg-coral-50 px-3 py-2.5">
            <X size={14} className="mt-0.5 shrink-0 text-coral-500" />
            <p className="text-[12px] font-semibold text-coral-700">{cError}</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Title *</span>
            <input className={inputCls} placeholder="e.g. Quadratic equations — problem set 13" value={cForm.title}
              onChange={(e) => setCForm({ ...cForm, title: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Subject</span>
            <select className={inputCls} value={cForm.subject} onChange={(e) => setCForm({ ...cForm, subject: e.target.value })}>
              {subjects.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Class</span>
            <select className={inputCls} value={cForm.klass} onChange={(e) => setCForm({ ...cForm, klass: e.target.value })}>
              {Object.keys(classCounts).map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="col-span-2 block">
            <span className="mb-1 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Due date *</span>
            <input className={inputCls} type="date" min={new Date().toISOString().slice(0, 10)} value={cForm.dueDate}
              onChange={(e) => setCForm({ ...cForm, dueDate: e.target.value })} />
          </label>

          {/* PDF attachments */}
          <div className="col-span-2">
            <span className="mb-1.5 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">PDF attachments · multiple allowed</span>
            <label className="group flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line bg-paper/40 py-5 transition-all hover:border-lake-400 hover:bg-lake-50/50">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lake-100 text-lake-700 transition-transform duration-300 group-hover:scale-110">
                <Upload size={16} />
              </span>
              <span className="text-[12.5px] font-bold text-ink/70">Drop PDFs here or click to browse</span>
              <span className="font-mono text-[9.5px] text-ink/40">up to 10 MB each · students can view & download</span>
              <input type="file" accept="application/pdf,.pdf" multiple className="hidden"
                onChange={(e) => { pickFiles(e.target.files); e.target.value = ""; }} />
            </label>
            {cFiles.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {cFiles.map((f, i) => (
                  <span key={`${f.name}-${i}`} className="anim-pop flex items-center gap-1.5 rounded-lg border border-lake-200 bg-lake-50 py-1 pr-1 pl-2 text-[11px] font-bold text-lake-700">
                    <FileText size={11} /> {f.name}
                    <span className="font-mono text-[9px] font-semibold text-lake-600/70">{fmtSize(f.size)}</span>
                    <button onClick={() => setCFiles((l) => l.filter((_, j) => j !== i))}
                      className="rounded-md p-0.5 transition-colors hover:bg-lake-100">
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Btn onClick={() => setCreating(false)}>Cancel</Btn>
          <Btn variant="primary" icon={cSaving ? Loader2 : Send} onClick={createHomework} disabled={cSaving}>
            {cSaving ? "Uploading…" : "Assign to class"}
          </Btn>
        </div>
      </Modal>

      {/* attachments modal */}
      <Modal open={!!attachFor} onClose={() => setAttachFor(null)} width="max-w-md"
        title={attachFor ? `Attachments — ${attachFor.klass}` : ""}>
        {attachLoading && <div className="shimmer h-20 rounded-xl" />}
        {!attachLoading && attachList.length === 0 && (
          <p className="py-6 text-center text-xs text-ink/40">No files attached to this assignment.</p>
        )}
        <div className="space-y-2">
          {attachList.map((f) => (
            <div key={f.id} className="flex items-center gap-3 rounded-xl border border-line p-3 transition-colors hover:border-lake-300 hover:bg-lake-50/40">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-coral-50 text-coral-600"><FileText size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-ink">{f.name}</p>
                <p className="font-mono text-[9.5px] text-ink/40">{fmtSize(f.size)} · by {f.uploadedBy}</p>
              </div>
              <Btn size="sm" icon={Eye} onClick={() => setViewing({ url: `/api/homework-files/${f.id}`, name: f.name })}>View</Btn>
              <a href={`/api/homework-files/${f.id}?download=1`} download={f.name}>
                <Btn size="sm" variant="primary" icon={Download}>Get</Btn>
              </a>
            </div>
          ))}
        </div>
      </Modal>

      {/* PDF viewer */}
      <Modal open={!!viewing} onClose={() => setViewing(null)} width="max-w-3xl"
        title={viewing ? <span className="flex items-center gap-2"><FileText size={16} className="text-coral-500" /> {viewing.name}</span> : ""}>
        {viewing && (
          <div>
            <iframe src={viewing.url} title={viewing.name} className="h-[62vh] w-full rounded-xl border border-line bg-paper/40" />
            <div className="mt-3 flex justify-end">
              <a href={`${viewing.url}?download=1`} download={viewing.name}>
                <Btn variant="primary" icon={Download}>Download PDF</Btn>
              </a>
            </div>
          </div>
        )}
      </Modal>

      {/* grading modal */}
      <Modal open={!!grading} onClose={() => setGrading(null)} title={grading ? `Review — ${grading.title}` : ""}>
        {grading && (
          <GradingPanel hw={grading} onDone={() => {
            setItems((l) => l.map((x) => (x.id === grading.id ? { ...x, status: "closed" } : x)));
            setGrading(null);
            toast({ title: "Grades saved", desc: `${grading.total} students · pushed to gradebook`, tone: "success" });
          }} />
        )}
      </Modal>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">{label}</span>
      {children}
    </label>
  );
}

function GradingPanel({ hw, onDone }: { hw: HomeworkRow; onDone: () => void }) {
  const names = ["Aziz Karimov", "Dilnoza Rashidova", "Rena Fatxullayeva", "Doston Umarov", "Sevara Alimova"];
  const [scores, setScores] = useState<Record<string, number>>({ "Aziz Karimov": 5, "Dilnoza Rashidova": 5, "Rena Fatxullayeva": 4, "Doston Umarov": 4 });
  return (
    <div>
      <p className="mb-3 text-[12px] text-ink/55">{hw.subject} · Class {hw.klass} · {hw.submitted} submissions · deadline {hw.due} · graded out of 5.0</p>
      <div className="space-y-2">
        {names.map((n) => (
          <div key={n} className="flex items-center gap-3 rounded-xl border border-line p-2.5 transition-colors hover:border-pine-300">
            <Avatar name={n} size={30} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-bold text-ink">{n}</span>
              <span className="flex items-center gap-1 font-mono text-[9px] text-ink/40"><Paperclip size={9} /> submission.pdf · uploaded 17:42</span>
            </span>
            <div className="flex gap-1">
              {[2, 3, 4, 5].map((v) => (
                <button key={v} onClick={() => setScores((s) => ({ ...s, [n]: v }))}
                  className={`h-7 w-7 rounded-lg font-mono text-[11px] font-extrabold transition-all duration-150 active:scale-90 ${
                    scores[n] === v ? "bg-pine-900 text-white shadow" : "border border-line bg-white text-ink/45 hover:border-pine-400 hover:text-pine-800 hover:scale-110"
                  }`}>
                  {v}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Btn variant="primary" className="mt-4 w-full" icon={CheckCircle2} onClick={onDone}>Save & push to gradebook</Btn>
    </div>
  );
}
