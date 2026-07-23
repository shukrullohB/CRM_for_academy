"use client";

import { Bot, FileText, GraduationCap, LineChart, Megaphone, Sparkles, Wand2 } from "lucide-react";
import { RevenueChart } from "@/components/charts";
import { Badge, Button, Card, EmptyState, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { useState } from "react";

const tools = [
  ["Generate Homework", "Create differentiated homework with answer key.", FileText],
  ["Generate Quiz", "Build quizzes from any subject objective.", GraduationCap],
  ["Generate Exam", "Draft exam papers with sections and rubrics.", FileText],
  ["Generate Lesson Plan", "Plan a week of lessons in the school style.", Sparkles],
  ["Analyze Performance", "Find grade, attendance and homework patterns.", LineChart],
  ["Generate Announcements", "Write multilingual parent communications.", Megaphone],
  ["Attendance Prediction", "Forecast absences before they happen.", Bot],
  ["Student Risk Prediction", "Prioritize interventions with clear reasons.", Bot]
] as const;

const suggestedPrompts = [
  "Which students are at risk this week and why?",
  "Create a bilingual announcement for Grade 8A's science fair",
  "Generate a homework assignment for IELTS B2 speaking",
  "Predict next week's attendance for each class",
  "Draft an exam paper for Cambridge Math Level 3"
];

const recentConversations = [
  "Attendance drop analysis for Grade 8A",
  "Generate IELTS mock exam with rubric",
  "Parent communication for overdue invoices",
  "Lesson plan for Robotics 1 - Week 5"
];

const aiResponses = [
  "Based on the attendance data, 8 students need attention. The strongest signals are attendance drops, missing homework and unpaid invoices. I can create parent messages and an intervention plan.",
  "I've analyzed the grade distribution across all classes. The top performers are in Grade 8A Mathematics, while Robotics 1 shows the most improvement. Would you like me to generate targeted interventions?",
  "For the IELTS B2 speaking exam, I've created a mock paper with 4 sections, a detailed rubric, and sample responses. The estimated grading time is 45 minutes for a class of 18 students.",
  "I've drafted a bilingual announcement (English + Uzbek) for the science fair. The message includes timing, location, judging criteria, and a parent RSVP link. Ready for your review."
];

export default function Page() {
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "ai"; content: string }[]>([
    { role: "user", content: "Which students are at risk this week and why?" },
    { role: "ai", content: "8 students need attention. The strongest signals are attendance drops, missing homework and unpaid invoices. I can create parent messages and an intervention plan." }
  ]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");

  const handleSend = () => {
    if (!chatInput.trim()) return;

    const userMessage = { role: "user" as const, content: chatInput };
    setChatHistory((prev) => [...prev, userMessage]);
    setChatInput("");
    setIsStreaming(true);
    setStreamingText("");

    const fullResponse = aiResponses[Math.floor(Math.random() * aiResponses.length)];
    let i = 0;

    const interval = setInterval(() => {
      if (i < fullResponse.length) {
        setStreamingText((prev) => prev + fullResponse[i]);
        i++;
      } else {
        clearInterval(interval);
        setChatHistory((prev) => [...prev, { role: "ai", content: fullResponse }]);
        setIsStreaming(false);
        setStreamingText("");
      }
    }, 15);
  };

  const handlePromptClick = (prompt: string) => {
    setChatInput(prompt);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="AI selling point"
        title="AI Center"
        description="A realistic futuristic workspace for administrators and teachers to generate content, analyze data, predict risk and create reports from natural language."
        actions={<Button variant="ai" onClick={() => alert("New AI task feature coming soon")}><Sparkles className="h-4 w-4" /> New AI task</Button>}
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_420px]">
        <Card className="overflow-hidden p-5">
          <SectionTitle title="AI Chat" action="School data connected" />
          <div className="surface-grid space-y-4 rounded-xl2 border border-border bg-slate-50/80 p-4">
            <div className="max-h-[400px] space-y-4 overflow-y-auto">
              {chatHistory.map((msg, index) => (
                <div key={index} className={`max-w-2xl rounded-xl2 p-4 text-sm leading-6 shadow-sm ${msg.role === "user" ? "ml-auto border border-border bg-white" : "border-violet-100 bg-violet-50 text-slate-800"}`}>
                  {msg.role === "ai" ? (
                    <div className="mb-2 flex items-center gap-2 text-xs text-violet-600">
                      <Wand2 className="h-3.5 w-3.5" />
                      <span>AcademyOS AI</span>
                    </div>
                  ) : null}
                  {msg.content}
                </div>
              ))}
              {isStreaming ? (
                <div className="max-w-2xl rounded-xl2 border border-violet-100 bg-violet-50 p-4 text-sm leading-6 text-slate-800 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 text-xs text-violet-600">
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>AcademyOS AI</span>
                  </div>
                  {streamingText}
                  <span className="animate-pulse">|</span>
                </div>
              ) : null}
            </div>
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !isStreaming && handleSend()}
                className="h-11 flex-1 rounded-xl border border-border bg-white px-3 text-sm shadow-inner outline-none"
                placeholder="Ask anything about school data..."
                disabled={isStreaming}
              />
              <Button variant="ai" onClick={handleSend} disabled={isStreaming || !chatInput.trim()}>
                <Sparkles className="h-4 w-4" /> Run
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handlePromptClick(prompt)}
                  className="rounded-xl border border-border bg-white px-3 py-2 text-left text-xs text-muted transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <SectionTitle title="Recent Conversations" action="View all" />
            <div className="space-y-2">
              {recentConversations.map((conv) => (
                <button key={conv} className="block w-full rounded-xl border border-border bg-white p-3 text-left text-sm transition hover:bg-slate-50">
                  <p className="font-medium">{conv}</p>
                  <p className="mt-1 text-xs text-muted">2 hours ago</p>
                </button>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <SectionTitle title="Prediction Model" />
            <div className="h-[260px]"><RevenueChart /></div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="ai">Risk model</Badge>
              <Badge tone="good">94% confidence</Badge>
              <Badge>Updated 4 min ago</Badge>
            </div>
          </Card>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {tools.map(([label, copy, Icon]) => (
          <button key={label} className="group rounded-xl2 border border-border bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:bg-violet-50/40 hover:shadow-lift">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-ai transition group-hover:scale-105">
              <Icon className="h-5 w-5" />
            </div>
            <p className="font-semibold">{label}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
          </button>
        ))}
      </div>
      <Card className="p-5">
        <SectionTitle title="AI Output Review State" />
        <EmptyState title="Generated content waits for human approval" description="The assistant never feels like a toy. Every generated report, quiz, exam or announcement lands in a polished review state before publishing." action="Open review queue" />
      </Card>
    </div>
  );
}
