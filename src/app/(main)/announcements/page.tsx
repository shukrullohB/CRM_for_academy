"use client";
import { useState } from "react";
import {
  Megaphone, Paperclip, Pin, Plus, Send, Users, X,
} from "lucide-react";
import { announcements as seed } from "@/data/mock";
import type { Announcement } from "@/data/mock";
import { Avatar, Badge, Btn, Chip, PageHead, Reveal, Toggle, useToast } from "@/components/ui";

const categories = ["All", "General", "Academic", "Event", "Urgent", "Fees"] as const;
const audiences = ["Students", "Teachers", "Parents", "Specific classes"];

export default function AnnouncementsPage() {
  const toast = useToast();
  const [items, setItems] = useState<Announcement[]>(seed);
  const [filter, setFilter] = useState<(typeof categories)[number]>("All");
  const [composing, setComposing] = useState(false);

  // composer state
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [cat, setCat] = useState<Announcement["category"]>("General");
  const [aud, setAud] = useState<string[]>(["Parents"]);
  const [high, setHigh] = useState(false);
  const [pinned, setPinned] = useState(false);

  const publish = () => {
    if (!title.trim()) { toast({ title: "Add a title first", tone: "warn" }); return; }
    const a: Announcement = {
      id: `A-${Date.now()}`, title: title.trim(), body: body.trim() || "—",
      category: cat, audience: aud, pinned, priority: high ? "high" : "normal",
      unread: false, author: "Feruza Karimova", date: "Just now", attachments: 0,
    };
    setItems((l) => [a, ...l]);
    setTitle(""); setBody(""); setHigh(false); setPinned(false); setComposing(false);
    toast({ title: "Announcement published", desc: `Sent to ${aud.join(", ") || "everyone"} · push + Telegram`, tone: "success" });
  };

  const toggleAud = (a: string) =>
    setAud((l) => (l.includes(a) ? l.filter((x) => x !== a) : [...l, a]));

  const visible = items
    .filter((i) => filter === "All" || i.category === filter)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <>
      <PageHead
        title="Announcements"
        sub={`${items.filter((a) => a.unread).length} unread · ${items.filter((a) => a.pinned).length} pinned`}
        actions={<Btn variant="primary" icon={composing ? X : Plus} onClick={() => setComposing((c) => !c)}>{composing ? "Close" : "New Announcement"}</Btn>}
      />

      {/* composer */}
      {composing && (
        <Reveal>
          <div className="anim-pop mb-5 overflow-hidden rounded-2xl border border-pine-300 bg-white shadow-[var(--shadow-lift)]">
            <div className="chalk-bg flex items-center gap-2.5 px-5 py-3 text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold-400 text-pine-950"><Megaphone size={14} /></span>
              <p className="font-display text-[15px] font-bold">Compose announcement</p>
              <Badge tone="amber" dot>draft</Badge>
            </div>
            <div className="space-y-3.5 p-5">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title — e.g. 'Photo day on Thursday'"
                className="h-10 w-full rounded-xl border border-line bg-paper/40 px-3.5 text-[14px] font-bold outline-none transition-all focus:border-pine-400 focus:bg-white focus:ring-4 focus:ring-pine-100" />
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Write the details…"
                className="w-full rounded-xl border border-line bg-paper/40 px-3.5 py-2.5 text-[13px] outline-none transition-all focus:border-pine-400 focus:bg-white focus:ring-4 focus:ring-pine-100" />
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Category</span>
                {categories.slice(1).map((c) => (
                  <Chip key={c} active={cat === c} onClick={() => setCat(c as Announcement["category"])}>{c}</Chip>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Audience</span>
                {audiences.map((a) => (
                  <Chip key={a} active={aud.includes(a)} onClick={() => toggleAud(a)} icon={a === "Specific classes" ? Users : undefined}>{a}</Chip>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-5 border-t border-line/70 pt-3.5">
                <label className="flex items-center gap-2 text-[12px] font-bold text-ink/65">
                  <Toggle on={pinned} onChange={() => setPinned((p) => !p)} /> Pin to top
                </label>
                <label className="flex items-center gap-2 text-[12px] font-bold text-ink/65">
                  <Toggle on={high} onChange={() => setHigh((h) => !h)} /> High priority
                </label>
                <Btn icon={Paperclip} onClick={() => toast({ title: "Attachment added", desc: "schedule.pdf · 120 KB", tone: "info" })}>Attach</Btn>
                <Btn variant="primary" icon={Send} className="ml-auto" onClick={publish}>Publish now</Btn>
              </div>
            </div>
          </div>
        </Reveal>
      )}

      {/* filters */}
      <div className="anim-rise mb-4 flex flex-wrap gap-1.5" style={{ animationDelay: "60ms" }}>
        {categories.map((c) => (
          <Chip key={c} active={filter === c} onClick={() => setFilter(c)}
            count={c === "All" ? items.length : items.filter((i) => i.category === c).length}>
            {c}
          </Chip>
        ))}
      </div>

      {/* feed */}
      <div className="space-y-3">
        {visible.map((a, i) => (
          <Reveal key={a.id} delay={i * 40}>
            <article
              onClick={() => setItems((l) => l.map((x) => (x.id === a.id ? { ...x, unread: false } : x)))}
              className={`group lift relative cursor-pointer rounded-2xl border bg-white p-4 pl-5 transition-colors ${
                a.unread ? "border-gold-300 bg-gold-50/40" : "border-line"
              } ${a.pinned ? "ring-1 ring-gold-200" : ""}`}
            >
              <span className={`absolute top-4 left-0 h-6 w-1 rounded-r-full ${
                a.priority === "high" ? "bg-coral-500" : a.category === "Academic" ? "bg-lake-500" : a.category === "Fees" ? "bg-gold-500" : "bg-pine-500"
              }`} />
              <div className="flex flex-wrap items-center gap-2">
                {a.pinned && <Pin size={12} className="text-gold-600" />}
                <h3 className={`text-[14.5px] ${a.unread ? "font-extrabold text-ink" : "font-bold text-ink/75"}`}>{a.title}</h3>
                {a.unread && <span className="h-2 w-2 rounded-full bg-coral-500" />}
                <span className="ml-auto flex items-center gap-1.5">
                  <Badge tone={a.priority === "high" ? "red" : a.category === "Academic" ? "blue" : a.category === "Fees" ? "amber" : "gray"}>
                    {a.priority === "high" ? "High priority" : a.category}
                  </Badge>
                  <button
                    onClick={(e) => { e.stopPropagation(); setItems((l) => l.map((x) => (x.id === a.id ? { ...x, pinned: !x.pinned } : x))); }}
                    className="rounded-lg p-1.5 text-ink/30 transition-all hover:scale-110 hover:bg-gold-50 hover:text-gold-600" title={a.pinned ? "Unpin" : "Pin"}>
                    <Pin size={13} className={a.pinned ? "fill-gold-400 text-gold-600" : ""} />
                  </button>
                </span>
              </div>
              <p className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-ink/55">{a.body}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[10.5px] text-ink/45">
                <Avatar name={a.author} size={20} />
                <span className="font-semibold text-ink/60">{a.author}</span>
                <span>· {a.date}</span>
                <span className="mx-1 h-3 w-px bg-line" />
                {a.audience.map((x) => <Badge key={x} tone="dark">{x}</Badge>)}
                {a.attachments > 0 && (
                  <span className="ml-auto flex items-center gap-1 rounded-lg bg-paper px-2 py-1 font-mono font-bold text-ink/55 transition-colors group-hover:bg-pine-100 group-hover:text-pine-800">
                    <Paperclip size={10} /> {a.attachments} file{a.attachments > 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </>
  );
}
