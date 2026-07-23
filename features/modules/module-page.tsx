import { ArrowUpRight, CheckCircle2, Clock3, Sparkles, Users, WalletCards, FileText, Mail } from "lucide-react";
import { AttendanceChart, GradeDistributionChart, RevenueChart } from "@/components/charts";
import { TeachersTable, TransactionsTable } from "@/components/tables";
import { Badge, Button, Card, EmptyState, PageHeader, SectionTitle, SkeletonRows } from "@/components/ui/primitives";
import { DialogPreview } from "@/components/ui/dialog-preview";
import { moduleCopy } from "@/lib/data";

const labels = ["Overview", "Attention", "Progress", "Completed"];

function SectionCard({ title, meta, badge }: { title: string; meta: string; badge: string }) {
  const tone = badge === "Security first" || badge === "Published" || badge === "Synced" || badge === "Ready" || badge === "Auto-generated" || badge === "All clear" || badge === "Protected" || badge === "Available" || badge === "Audited" || badge === "No conflicts" || badge === "Live" ? "good" : badge === "AI feedback ready" ? "ai" : badge === "Pending approval" || badge === "Waiting list" || badge === "Invoice follow-up" || badge === "Consent pending" || badge === "Requires review" || badge === "Reorder soon" ? "warn" : "blue";

  return (
    <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-xs text-muted">{meta}</p>
        </div>
        <Badge tone={tone as "neutral" | "good" | "warn" | "bad" | "ai" | "blue"}>{badge}</Badge>
      </div>
    </div>
  );
}

export function ModulePage({ module }: { module: keyof typeof moduleCopy }) {
  const data = moduleCopy[module];
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        actions={<><Button variant="ghost">Export</Button><Button variant="ai"><Sparkles className="h-4 w-4" /> Ask AI</Button></>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.stats.map((stat, index) => (
          <Card key={stat} className="group overflow-hidden p-4 transition hover:-translate-y-1 hover:shadow-lift">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted">{labels[index]}</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-primary transition group-hover:scale-105">
                {index === 0 ? <Users className="h-4 w-4" /> : index === 1 ? <Clock3 className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-normal">{stat}</p>
            <p className="mt-2 text-xs text-muted">Updated live from the workspace</p>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <Card className="p-5">
          <SectionTitle title={`${data.title} Workspace`} action="Customize" />
          {module === "teachers" ? (
            <TeachersTable />
          ) : module === "analytics" || module === "reports" ? (
            <div className="h-[310px]"><RevenueChart /></div>
          ) : module === "parents" ? (
            <div className="space-y-3">
              <SectionCard title="Grade 8A Parents" meta="28 guardians · 12 unread" badge="Meeting booked" />
              <SectionCard title="IELTS B2 Parents" meta="14 guardians · 5 unread" badge="Invoice follow-up" />
              <SectionCard title="Robotics 1 Guardians" meta="9 guardians · 2 unread" badge="Consent pending" />
              <SectionCard title="SAT Advanced Parents" meta="11 guardians · 0 unread" badge="All clear" />
            </div>
          ) : module === "classes" ? (
            <div className="grid gap-3 md:grid-cols-2">
              <SectionCard title="Grade 8A" meta="24 students · Room 204" badge="Full" />
              <SectionCard title="IELTS B2" meta="18 students · Studio 2" badge="2 seats open" />
              <SectionCard title="Robotics 1" meta="16 students · Lab 4" badge="Waiting list" />
              <SectionCard title="SAT Advanced" meta="20 students · Room 307" badge="On schedule" />
            </div>
          ) : module === "subjects" ? (
            <div className="space-y-3">
              <SectionCard title="Mathematics" meta="312 syllabus units" badge="Assessment mapped" />
              <SectionCard title="English" meta="184 syllabus units" badge="Workbook ready" />
              <SectionCard title="Computer Science" meta="76 syllabus units" badge="Lab materials ready" />
              <SectionCard title="Physics" meta="58 syllabus units" badge="Exam prep staged" />
            </div>
          ) : module === "homework" || module === "assignments" ? (
            <div className="space-y-3">
              <SectionCard title="Grade 8 Algebra Worksheet" meta="48 assigned · 19 pending" badge="Requires review" />
              <SectionCard title="IELTS Essay Draft" meta="22 assigned · 7 late" badge="AI feedback ready" />
              <SectionCard title="Science Lab Report" meta="16 assigned · 14 submitted" badge="Pending rubric" />
              <SectionCard title="Coding Quiz" meta="31 assigned · 31 submitted" badge="Auto-graded" />
            </div>
          ) : module === "exams" ? (
            <div className="grid gap-3 md:grid-cols-2">
              <SectionCard title="Mock Exam #3" meta="Monday 09:00" badge="Rooms assigned" />
              <SectionCard title="Final Term Math" meta="Wednesday 12:30" badge="Paper drafted" />
              <SectionCard title="IELTS Speaking" meta="Thursday 15:00" badge="Invigilators ready" />
              <SectionCard title="Placement Test" meta="Friday 10:00" badge="No conflicts" />
            </div>
          ) : module === "reports" ? (
            <div className="grid gap-3 md:grid-cols-2">
              <SectionCard title="Attendance export" meta="Scheduled daily · CSV, XLSX, PDF" badge="Ready" />
              <SectionCard title="Finance summary" meta="This month · Board packet" badge="Pending approval" />
              <SectionCard title="At-risk students" meta="Triggered by AI model" badge="Auto-generated" />
              <SectionCard title="Teacher workload" meta="Weekly distribution" badge="Published" />
            </div>
          ) : module === "settings" ? (
            <div className="grid gap-3 md:grid-cols-2">
              <SectionCard title="Roles & permissions" meta="8 roles configured" badge="Security first" />
              <SectionCard title="School profile" meta="Brand, logo, branches" badge="Published" />
              <SectionCard title="Integrations" meta="6 connected services" badge="Synced" />
              <SectionCard title="Audit log" meta="1,284 events this month" badge="Review ready" />
            </div>
          ) : module === "help" ? (
            <div className="space-y-3">
              <SectionCard title="Getting started" meta="Onboarding checklists and product tours" badge="Guide" />
              <SectionCard title="Billing issues" meta="Support tickets and payment questions" badge="Live" />
              <SectionCard title="Training materials" meta="Short videos for staff and admins" badge="Library" />
              <SectionCard title="AI assistance" meta="Prompt examples for daily tasks" badge="Assistant" />
            </div>
          ) : module === "profile" ? (
            <div className="grid gap-3 md:grid-cols-2">
              <SectionCard title="Personal info" meta="Name, language, locale" badge="Editable" />
              <SectionCard title="Security" meta="2FA, sessions, devices" badge="Protected" />
              <SectionCard title="Notifications" meta="Email, SMS, in-app rules" badge="Configured" />
              <SectionCard title="Preferences" meta="Theme, density, shortcuts" badge="Saved" />
            </div>
          ) : module === "inventory" ? (
            <div className="grid gap-3 md:grid-cols-2">
              <SectionCard title="Classroom devices" meta="Laptops, tablets, projectors" badge="32 low stock" />
              <SectionCard title="Lab materials" meta="Chemistry and robotics kits" badge="Reorder soon" />
              <SectionCard title="Books & print" meta="Library, workbooks, handouts" badge="Available" />
              <SectionCard title="Assigned assets" meta="Asset ownership tracked" badge="Audited" />
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {data.actions.concat(["Review queue", "Automate workflow"]).map((action) => (
                <button key={action} className="group rounded-xl border border-border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-lift">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{action}</p>
                      <p className="mt-2 text-xs leading-5 text-muted">Owner assigned, status tracked, audit trail ready.</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted transition group-hover:text-primary" />
                  </div>
                  <div className="mt-4 flex items-center gap-2"><Badge tone="blue">Ready</Badge><Badge>2 min</Badge></div>
                </button>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-5">
          <SectionTitle title="Intelligence Panel" action="Details" />
          {module === "settings" ? (
            <div className="mt-4 space-y-2">
              {["Security review passed", "No pending permission changes", "SSO and audit sync healthy"].map((item, index) => (
                <div key={item} className="flex items-center justify-between rounded-xl border border-border bg-slate-50 p-3 text-sm">
                  <span>{item}</span>
                  <Badge tone={index === 0 ? "good" : index === 1 ? "blue" : "ai"}>{index === 0 ? "OK" : index === 1 ? "Live" : "AI"}</Badge>
                </div>
              ))}
            </div>
          ) : module === "reports" ? (
            <div className="space-y-2">
              <div className="h-[220px]"><AttendanceChart /></div>
              {[["Finance export queued", "AI"], ["Attendance PDF ready", "OK"], ["Two scheduled jobs active", "Live"]].map(([item, tone]) => (
                <div key={item as string} className="flex items-center justify-between rounded-xl border border-border bg-slate-50 p-3 text-sm">
                  <span>{item as string}</span>
                  <Badge tone={tone === "AI" ? "ai" : "good"}>{tone as string}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="h-[220px]">{module === "analytics" ? <GradeDistributionChart /> : <AttendanceChart />}</div>
              <div className="mt-4 space-y-2">
                {["AI summary generated 4 minutes ago", "No critical blockers", "2 automations available"].map((item, index) => (
                  <div key={item} className="flex items-center justify-between rounded-xl border border-border bg-slate-50 p-3 text-sm">
                    <span>{item}</span>
                    <Badge tone={index === 0 ? "ai" : "good"}>{index === 0 ? "AI" : "OK"}</Badge>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
        <Card className="p-5">
          <SectionTitle title="Loading State" />
          <SkeletonRows rows={3} />
        </Card>
        <Card className="p-5">
          <SectionTitle title="Modern Dialog" />
          <DialogPreview />
        </Card>
      </div>
      <Card className="p-5">
        <SectionTitle title="Empty State" />
        <EmptyState title="No unresolved exceptions" description="When this module has no urgent records, the screen still feels intentional and useful instead of unfinished." action="Create workflow" />
      </Card>
    </div>
  );
}

export function FinanceLikePage({ title = "Payments" }: { title?: "Payments" | "Finance" }) {
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Revenue operations"
        title={title}
        description="Revenue dashboard, collection analytics, transactions, invoices, receipts, payment status, Click, Payme, cash, card, bank transfer and Stripe."
        actions={<><Button variant="ghost">Export</Button><Button>New invoice</Button></>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["$101k collected", "$18.6k overdue", "94% collection", "312 receipts"].map((stat, index) => <Card key={stat} className="p-4 transition hover:-translate-y-1 hover:shadow-lift"><p className="text-sm font-medium text-muted">{["Revenue", "Receivables", "Health", "Proof"][index]}</p><p className="mt-3 text-2xl font-semibold">{stat}</p><p className="mt-2 text-sm text-muted">Current month</p></Card>)}
      </div>
      <div className="grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
        <Card className="p-5"><SectionTitle title="Collection Analytics" /><div className="h-[310px]"><RevenueChart /></div></Card>
        <Card className="p-5"><SectionTitle title="Transactions" action="Reconcile" /><TransactionsTable /></Card>
      </div>
    </div>
  );
}
