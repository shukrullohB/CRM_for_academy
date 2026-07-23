"use client";

import { Bell, Paperclip, Send, Sparkles } from "lucide-react";
import { Badge, Button, Card, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { useState } from "react";

export default function Page() {
  const feed = ["IELTS mock exam moved to Friday", "Parent meeting window opens today", "Grade 8A science fair briefing", "New winter schedule published"];
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [published, setPublished] = useState(feed);

  const handlePublish = () => {
    if (!title.trim()) return;
    const newAnnouncement = `${title}${message ? " — " + message.slice(0, 40) + "..." : ""}`;
    setPublished([newAnnouncement, ...published]);
    setTitle("");
    setMessage("");
  };

  const handleImprove = () => {
    if (message) {
      setMessage(message + " Thank you for your attention. Please confirm receipt.");
    } else {
      setMessage("This is an automated announcement from AcademyOS. Please review all details carefully.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Broadcast center"
        title="Announcements"
        description="Announcement feed with categories, pinned items, unread state, audience selection, attachments and quick announcement composer."
        actions={<Button onClick={handlePublish}><Send className="h-4 w-4" /> Publish</Button>}
      />
      <div className="grid gap-4 xl:grid-cols-[400px_1fr]">
        <Card className="p-5">
          <SectionTitle title="Quick Announcement" />
          <div className="space-y-3">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="focus-ring h-11 w-full rounded-xl border border-border bg-slate-50 px-3 text-sm shadow-inner"
                placeholder="Parent meeting reminder"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="focus-ring min-h-36 w-full resize-none rounded-xl border border-border bg-slate-50 p-3 text-sm leading-6 shadow-inner"
                placeholder="Write a polished announcement..."
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge>Parents</Badge>
              <Badge>Teachers</Badge>
              <Badge tone="warn">Priority</Badge>
              <Badge tone="ai">AI rewrite</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="ghost"><Paperclip className="h-4 w-4" /> Attach</Button>
              <Button variant="ai" onClick={handleImprove}><Sparkles className="h-4 w-4" /> Improve</Button>
            </div>
            <Button className="w-full" onClick={handlePublish}>Send announcement</Button>
          </div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Announcement Feed" action="All categories" />
          <div className="space-y-3">
            {published.map((item, index) => (
              <div key={item} className="rounded-xl border border-border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-primary"><Bell className="h-4 w-4" /></span>
                  <Badge tone={index < 2 ? "warn" : "neutral"}>{index < 2 ? "Pinned" : "Unread"}</Badge>
                </div>
                <h3 className="font-semibold">{item}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">Audience: {index % 2 ? "Teachers and selected classes" : "Parents and students"} · Attachments ready · Read tracking enabled.</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
