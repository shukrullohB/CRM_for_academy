import { Activity, Bell, CalendarCheck2, GraduationCap, Sparkles, TrendingUp, Users, WalletCards } from "lucide-react";
import { AttendanceChart, RevenueChart } from "@/components/charts";
import { StudentsTable } from "@/components/tables";
import { Badge, Button, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";
import { activity, schedule } from "@/lib/data";

export function DashboardPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Executive dashboard"
        title="Good morning, your school is on track."
        description="A focused command center for today’s classes, attendance, revenue, grading, announcements, activity and AI recommendations."
        actions={<><Button variant="ghost">Quick action</Button><Button variant="ghost">New announcement</Button><Button variant="ai"><Sparkles className="h-4 w-4" /> Ask AI</Button></>}
      />
      <Card className="grid gap-3 p-4 md:grid-cols-3">
        {[
          ["Approvals", "4 pending", "Budget, leave and timetable changes"],
          ["Alerts", "12 active", "Attendance drops and fee reminders"],
          ["Today", "3 priorities", "Parent call, staff review, exam prep"]
        ].map(([title, value, meta]) => (
          <div key={title as string} className="rounded-xl border border-border bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{title as string}</p>
            <p className="mt-2 text-2xl font-semibold tracking-normal">{value as string}</p>
            <p className="mt-2 text-sm text-muted">{meta as string}</p>
          </div>
        ))}
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Students" value="1,842" icon={Users} detail="Active learners" trend="+7.4%" />
        <Stat label="Teachers" value="126" icon={GraduationCap} tone="good" detail="Across 14 departments" trend="+3" />
        <Stat label="Attendance" value="94.2%" icon={Activity} tone="ai" detail="Today by 10:30" trend="+2.1%" />
        <Stat label="Overdue Fees" value="$18.6k" icon={WalletCards} tone="warn" detail="12% lower than last week" trend="-12%" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="p-5">
          <SectionTitle title="Attendance Progress" action="Open attendance" />
          <div className="h-[270px]"><AttendanceChart /></div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Operational Next Steps" action="Calendar" />
          <div className="space-y-3">
            {schedule.map(([time, lesson, group, room, teacher]) => (
              <div key={`${time}-${lesson}`} className="group grid grid-cols-[72px_1fr_auto] items-center gap-3 rounded-xl border border-border bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><CalendarCheck2 className="h-4 w-4" />{time}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{lesson}</p>
                  <p className="truncate text-xs text-muted">{group} · {teacher}</p>
                </div>
                <Badge>{room}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.3fr_.7fr]">
        <Card className="p-5">
          <SectionTitle title="Students Needing Attention" action="View directory" />
          <StudentsTable />
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <SectionTitle title="AI Recommendations" action="Run analysis" />
            <div className="space-y-3">
              {["Message 9 absent students before 11:00.", "Create extra lesson group for IELTS B2.", "Send payment reminders in Uzbek and English."].map((item) => (
                <div key={item} className="flex gap-3 rounded-xl border border-violet-100 bg-violet-50 p-3 text-sm leading-5 text-slate-700">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-ai" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <SectionTitle title="Recent Activity" />
            <div className="space-y-3">
              {activity.map((item) => (
                <div key={item} className="flex gap-3 rounded-xl border border-border bg-white p-3 text-sm shadow-sm">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary"><TrendingUp className="h-4 w-4" /></span>
                  <span className="text-slate-700">{item}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
        <Card className="p-5">
          <SectionTitle title="Revenue Analytics" action="Finance" />
          <div className="h-[250px]"><RevenueChart /></div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Announcements & Notifications" action="Create" />
          <div className="grid gap-3 md:grid-cols-2">
            {["IELTS mock exam moved to Friday", "Parent meeting window opens today", "Library inventory audit finished", "Grade 8A attendance improved 4%"].map((item, index) => (
              <div key={item} className="rounded-xl border border-border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift">
                <div className="mb-3 flex items-center justify-between"><Bell className="h-4 w-4 text-primary" /><Badge tone={index < 2 ? "warn" : "good"}>{index < 2 ? "Pinned" : "Read"}</Badge></div>
                <p className="text-sm font-semibold">{item}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
