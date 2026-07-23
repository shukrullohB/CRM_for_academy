"use client";
import { useEffect, useRef, useState } from "react";
import {
  Check, CheckCheck, ChevronLeft, Mic, Paperclip, Phone, Play, Search,
  Smile, Video,
} from "lucide-react";
import { chatMessages, chatThreads } from "@/data/mock";
import type { ChatMsg } from "@/data/mock";
import { Avatar, PageHead, Tabs, useToast } from "@/components/ui";

const replies = [
  "Got it, thank you! 🙏",
  "Will do 👍",
  "Can we talk after the 5th period?",
  "Sending the document in a minute.",
  "Noted — I'll confirm tonight.",
];

const emojis = ["👍", "🙏", "😊", "🎉", "📚", "✅", "❤️", "😅", "🔥", "🤝"];

export default function ChatPage() {
  const toast = useToast();
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState("C1");
  const [messages, setMessages] = useState<Record<string, ChatMsg[]>>(chatMessages);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [mobileChat, setMobileChat] = useState(false);

  const thread = chatThreads.find((t) => t.id === active)!;
  const threadMsgs = messages[active] ?? [
    { from: "them" as const, text: `Hello! This is the start of your conversation with ${thread.name}.`, time: "09:00" },
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [threadMsgs.length, typing, active]);

  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });

  const send = (text?: string, kind?: ChatMsg["kind"]) => {
    const body = (text ?? input).trim();
    if (!body && kind !== "voice") return;
    const mine: ChatMsg = { from: "me", text: body, time: now(), kind: kind ?? "text", read: false };
    setMessages((m) => ({ ...m, [active]: [...(m[active] ?? []), mine] }));
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const reply: ChatMsg = { from: "them", text: replies[Math.floor(Math.random() * replies.length)], time: now() };
      setMessages((m) => ({
        ...m,
        [active]: [...(m[active] ?? []).map((x) => (x.from === "me" ? { ...x, read: true } : x)), reply],
      }));
    }, 1800 + Math.random() * 1200);
  };

  const filteredThreads = chatThreads.filter((t) => {
    if (tab === "private" && t.type !== "private") return false;
    if (tab === "group" && t.type !== "group") return false;
    return t.name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <>
      <PageHead title="Chat" sub="Private chats, class groups, parents and teachers — all in one place" />
      <div className="anim-rise grid overflow-hidden rounded-2xl border border-line bg-white shadow-sm lg:grid-cols-[320px_1fr]" style={{ minHeight: 560 }}>
        {/* thread list */}
        <div className={`border-line lg:border-r ${mobileChat ? "hidden lg:block" : ""}`}>
          <div className="space-y-2.5 border-b border-line p-3">
            <div className="relative">
              <Search size={13} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink/35" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats…"
                className="h-8.5 w-full rounded-xl border border-line bg-paper/50 pl-8 text-[12.5px] outline-none transition-all focus:border-pine-400 focus:bg-white focus:ring-4 focus:ring-pine-100" />
            </div>
            <Tabs active={tab} onChange={setTab} tabs={[
              { id: "all", label: "All" },
              { id: "private", label: "Private" },
              { id: "group", label: "Groups" },
            ]} />
          </div>
          <div className="max-h-[480px] overflow-y-auto p-1.5">
            {filteredThreads.map((t) => {
              const last = (messages[t.id]?.slice(-1)[0]?.text) ?? t.last;
              return (
                <button key={t.id} onClick={() => { setActive(t.id); setMobileChat(true); }}
                  className={`flex w-full items-center gap-2.5 rounded-xl p-2.5 text-left transition-all duration-150 ${
                    active === t.id ? "bg-pine-900 text-white shadow" : "hover:translate-x-1 hover:bg-pine-50"
                  }`}>
                  <Avatar name={t.name} size={40} online={t.online} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={`truncate text-[13px] font-bold ${active === t.id ? "text-white" : "text-ink"}`}>{t.name}</span>
                      <span className={`ml-auto shrink-0 font-mono text-[9px] ${active === t.id ? "text-pine-300" : "text-ink/35"}`}>{t.time}</span>
                    </span>
                    <span className={`mt-0.5 flex items-center gap-2`}>
                      <span className={`truncate text-[11px] ${active === t.id ? "text-pine-200" : "text-ink/50"}`}>{last}</span>
                      {t.unread > 0 && (
                        <span className="ml-auto flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-coral-500 px-1 font-mono text-[9px] font-bold text-white">{t.unread}</span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* conversation */}
        <div className={`flex flex-col ${mobileChat ? "" : "hidden lg:flex"}`}>
          {/* header */}
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <button onClick={() => setMobileChat(false)} className="rounded-lg p-1.5 text-ink/50 hover:bg-pine-50 lg:hidden"><ChevronLeft size={17} /></button>
            <Avatar name={thread.name} size={38} online={thread.online} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-extrabold text-ink">{thread.name}</p>
              <p className="flex items-center gap-1.5 text-[10.5px] text-ink/45">
                {thread.role}
                {thread.online && <span className="text-emerald-600"> · online</span>}
              </p>
            </div>
            <button onClick={() => toast({ title: `Calling ${thread.name}…`, tone: "info" })} className="rounded-xl p-2 text-ink/45 transition-all hover:scale-110 hover:bg-pine-50 hover:text-pine-700"><Phone size={16} /></button>
            <button onClick={() => toast({ title: "Video call started", desc: "Link sent to the chat", tone: "info" })} className="rounded-xl p-2 text-ink/45 transition-all hover:scale-110 hover:bg-pine-50 hover:text-pine-700"><Video size={17} /></button>
          </div>

          {/* messages */}
          <div className="flex-1 space-y-2.5 overflow-y-auto bg-paper/50 p-4" style={{ maxHeight: 400, minHeight: 320 }}>
            {threadMsgs.map((m, i) => (
              <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                <div className={`group max-w-[75%] rounded-2xl px-3.5 py-2.5 shadow-sm transition-all duration-200 hover:shadow-md ${
                  m.from === "me"
                    ? "rounded-br-md bg-pine-900 text-white"
                    : "rounded-bl-md border border-line bg-white text-ink"
                }`}>
                  {m.kind === "voice" ? (
                    <div className="flex items-center gap-2.5 py-0.5">
                      <button className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-110 ${m.from === "me" ? "bg-white/15" : "bg-pine-100 text-pine-800"}`}>
                        <Play size={13} className="ml-0.5" />
                      </button>
                      <div className="flex h-7 items-end gap-[2px]">
                        {[5, 12, 8, 16, 10, 18, 7, 14, 9, 17, 6, 13, 11, 15, 8, 12, 5, 10].map((h, j) => (
                          <span key={j} className={`wave-bar w-[3px] rounded-full ${m.from === "me" ? "bg-gold-400" : "bg-pine-500"}`}
                            style={{ height: h, animationDelay: `${j * 70}ms` }} />
                        ))}
                      </div>
                      <span className="font-mono text-[9.5px] opacity-70">0:24</span>
                    </div>
                  ) : (
                    <p className="text-[13px] leading-relaxed">{m.text}</p>
                  )}
                  <span className={`mt-1 flex items-center justify-end gap-1 font-mono text-[8.5px] ${m.from === "me" ? "text-pine-300" : "text-ink/35"}`}>
                    {m.time}
                    {m.from === "me" && (m.read
                      ? <CheckCheck size={11} className="text-lake-300" />
                      : <Check size={11} />)}
                  </span>
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 shadow-sm">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="typing-dot h-1.5 w-1.5 rounded-full bg-pine-500" />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* composer */}
          <div className="relative flex items-center gap-2 border-t border-line p-3">
            {emojiOpen && (
              <div className="anim-pop absolute bottom-14 left-2 z-20 grid grid-cols-5 gap-1 rounded-xl border border-line bg-white p-2 shadow-lift">
                {emojis.map((e) => (
                  <button key={e} onClick={() => { setInput((v) => v + e); setEmojiOpen(false); }}
                    className="rounded-lg p-1.5 text-lg transition-transform hover:scale-125 hover:bg-pine-50">
                    {e}
                  </button>
                ))}
              </div>
            )}
            <button onClick={() => setEmojiOpen((o) => !o)}
              className={`rounded-xl p-2 transition-all hover:scale-110 ${emojiOpen ? "bg-gold-100 text-gold-700" : "text-ink/45 hover:bg-pine-50 hover:text-pine-700"}`}>
              <Smile size={17} />
            </button>
            <button onClick={() => toast({ title: "File picker opened", desc: "Images, PDFs up to 25 MB", tone: "info" })}
              className="rounded-xl p-2 text-ink/45 transition-all hover:scale-110 hover:bg-pine-50 hover:text-pine-700">
              <Paperclip size={16} />
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder={`Message ${thread.name.split(" ")[0]}…`}
              className="h-9.5 flex-1 rounded-xl border border-line bg-paper/40 px-3.5 text-[13px] outline-none transition-all focus:border-pine-400 focus:bg-white focus:ring-4 focus:ring-pine-100"
            />
            {input.trim() ? (
              <button onClick={() => send()}
                className="flex h-9.5 w-9.5 items-center justify-center rounded-xl bg-pine-900 text-white transition-all duration-200 hover:scale-105 hover:bg-pine-700 active:scale-90">
                <Check size={16} className="rotate-0" />
              </button>
            ) : (
              <button onClick={() => send("Voice message", "voice")} title="Record voice message"
                className="flex h-9.5 w-9.5 items-center justify-center rounded-xl bg-gold-400 text-pine-950 transition-all duration-200 hover:scale-105 hover:bg-gold-300 active:scale-90">
                <Mic size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
