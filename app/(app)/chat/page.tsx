"use client";

import { Bot, CheckCheck, Mic, Paperclip, Phone, Search, Send, Smile } from "lucide-react";
import { Badge, Button, Card, PageHeader } from "@/components/ui/primitives";
import { initials } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

type MessageType = "client" | "me" | "ai";

interface Message {
  id: number;
  type: MessageType;
  text: string;
  time: string;
}

interface Contact {
  id: number;
  name: string;
  meta: string;
  unread: string;
  online: boolean;
}

const contacts: Contact[] = [
  { id: 1, name: "Grade 8A Parents", meta: "28 online", unread: "3", online: true },
  { id: 2, name: "Kamila Rakhimova", meta: "Teacher · Math", unread: "1", online: true },
  { id: 3, name: "IELTS B2 Group", meta: "14 online", unread: "5", online: false },
  { id: 4, name: "Finance Office", meta: "Team channel", unread: "2", online: true },
  { id: 5, name: "Sofia Miller", meta: "Parent thread", unread: "0", online: false }
];

const aiReplies = [
  "I've summarized the key points from this conversation and queued parent reminders for the 3 overdue invoices.",
  "Based on the attendance data, I recommend sending a follow-up to the 5 students who missed yesterday's class.",
  "I can draft a bilingual announcement for the schedule change. Would you like me to proceed?",
  "The sentiment analysis shows mostly positive responses. One parent has a billing question that needs attention."
];

export default function Page() {
  const [activeContact, setActiveContact] = useState(contacts[0]);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, type: "client", text: "Can we confirm tomorrow's mock exam timing?", time: "09:42" },
    { id: 2, type: "me", text: "Yes, the schedule has been updated and parents were notified.", time: "09:44" },
    { id: 3, type: "ai", text: "AI summary: 3 parents asked about transportation and one invoice question remains open.", time: "09:45" }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Date.now(),
      type: "me",
      text: inputValue,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputValue("");
    setIsTyping(true);

    // Simulate AI reply after delay
    setTimeout(() => {
      const aiReply: Message = {
        id: Date.now() + 1,
        type: "ai",
        text: aiReplies[Math.floor(Math.random() * aiReplies.length)],
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setMessages((prev) => [...prev, aiReply]);
      setIsTyping(false);
    }, 1500);
  };

  const handleContactSwitch = (contact: Contact) => {
    setActiveContact(contact);
    setMessages([
      { id: 1, type: "client", text: `Hi, I'm reaching out about ${contact.name}.`, time: "09:30" },
      { id: 2, type: "me", text: "I see your message. Let me check on that right away.", time: "09:31" }
    ]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Messenger"
        title="Chat"
        description="A communication hub for parents, teachers and school teams with live status, message history and AI summaries."
        actions={<Button variant="ghost" onClick={() => alert("Call feature coming soon")}><Phone className="h-4 w-4" /> Call</Button>}
      />
      <Card className="grid gap-3 p-4 md:grid-cols-4">
        {[
          ["Channels", "18", "Across school groups"],
          ["Unread", "11", "Needs response"],
          ["AI summaries", "Active", "Conversation briefs ready"],
          ["Sentiment", "Healthy", "Mostly positive"]
        ].map(([label, value, meta]) => (
          <div key={label as string} className="rounded-xl border border-border bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label as string}</p>
            <p className="mt-2 text-2xl font-semibold tracking-normal">{value as string}</p>
            <p className="mt-2 text-sm text-muted">{meta as string}</p>
          </div>
        ))}
      </Card>
      <Card className="grid min-h-[680px] overflow-hidden xl:grid-cols-[360px_1fr_340px]">
        <aside className="border-r border-border bg-white p-4">
          <div className="mb-4 flex h-11 items-center gap-2 rounded-xl border border-border bg-slate-50/90 px-3 shadow-inner">
            <Search className="h-4 w-4 text-muted" />
            <input className="flex-1 bg-transparent text-sm outline-none" placeholder="Search conversations" />
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            <Badge tone="ai">Active now</Badge>
            <Badge>Teachers</Badge>
            <Badge>Parents</Badge>
          </div>
          <div className="space-y-2">
            {contacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => handleContactSwitch(contact)}
                className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${activeContact.id === contact.id ? "bg-slate-950 text-white shadow-sm" : "hover:bg-slate-50"}`}
              >
                <div className={`relative flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold ${activeContact.id === contact.id ? "bg-white/12 text-white" : "border border-border bg-white"}`}>
                  {initials(contact.name)}
                  {contact.online ? <span className="absolute bottom-0.5 right-0.5 h-2 w-2 rounded-full bg-success ring-2 ring-white" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{contact.name}</p>
                  <p className={`truncate text-xs ${activeContact.id === contact.id ? "text-slate-300" : "text-muted"}`}>{contact.meta}</p>
                </div>
                {contact.unread !== "0" ? <Badge tone={activeContact.id === contact.id ? "ai" : "blue"}>{contact.unread}</Badge> : null}
              </button>
            ))}
          </div>
        </aside>
        <section className="flex flex-col">
          <div className="flex items-center justify-between border-b border-border bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-slate-100 text-sm font-semibold">
                {initials(activeContact.name)}
              </div>
              <div>
                <h2 className="font-semibold">{activeContact.name}</h2>
                <p className="text-sm text-muted">{activeContact.meta}</p>
              </div>
            </div>
            <Badge tone="good">Healthy sentiment</Badge>
          </div>
          <div className="surface-grid flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-5">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.type === "me" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-2xl rounded-xl2 border p-4 text-sm leading-6 shadow-sm ${message.type === "me" ? "border-blue-600 bg-primary text-white" : message.type === "ai" ? "border-violet-100 bg-violet-50 text-slate-800" : "border-border bg-white"}`}>
                  <div className="mb-2 flex items-center gap-2 text-xs opacity-75">
                    {message.type === "ai" ? <Bot className="h-3.5 w-3.5" /> : null}
                    <span>{message.time}</span>
                    {message.type === "me" ? <CheckCheck className="h-3.5 w-3.5" /> : null}
                  </div>
                  {message.text}
                </div>
              </div>
            ))}
            {isTyping ? (
              <div className="flex justify-start">
                <div className="rounded-xl2 border border-violet-100 bg-violet-50 p-4 text-sm text-slate-800 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 text-xs opacity-75">
                    <Bot className="h-3.5 w-3.5" />
                    <span>AI is typing</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="block h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]"></span>
                    <span className="block h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]"></span>
                    <span className="block h-2 w-2 animate-bounce rounded-full bg-violet-400"></span>
                  </div>
                </div>
              </div>
            ) : null}
            <div ref={messagesEndRef} />
          </div>
          <div className="flex items-center gap-3 border-t border-border bg-white p-4">
            <Button variant="ghost"><Paperclip className="h-4 w-4" /></Button>
            <Button variant="ghost"><Mic className="h-4 w-4" /></Button>
            <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-border bg-slate-50 px-3 shadow-inner">
              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                className="flex-1 bg-transparent text-sm outline-none"
                placeholder={`Message ${activeContact.name}...`}
              />
              <Smile className="h-4 w-4 text-muted" />
            </div>
            <Button onClick={handleSend} disabled={!inputValue.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </section>
        <aside className="border-l border-border bg-white p-5">
          <h3 className="font-semibold">Conversation Intelligence</h3>
          <p className="mt-2 text-sm leading-6 text-muted">AI summarizes parent questions, extracts action items, detects sentiment and suggests replies in the school's tone.</p>
          <div className="mt-5 space-y-3">
            {["3 action items", "1 billing question", "Positive sentiment", "Reply draft ready"].map((item, index) => (
              <div key={item} className="rounded-xl border border-border bg-slate-50 p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{item}</span>
                  <Badge tone={index === 3 ? "ai" : index === 1 ? "warn" : "good"}>{index === 3 ? "AI" : "Live"}</Badge>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </Card>
    </div>
  );
}
