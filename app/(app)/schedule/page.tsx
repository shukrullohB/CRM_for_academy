"use client";

import { CalendarDays, MapPin, Users } from "lucide-react";
import { Badge, Button, Card, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { schedule } from "@/lib/data";

export default function Page() {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Timetable"
        title="Schedule"
        description="Weekly calendar, room planning, teacher load and a cleaner operational view for the school day."
        actions={<Button onClick={() => alert("New event feature coming soon")}><CalendarDays className="h-4 w-4" /> New event</Button>}
      />
      <Card className="grid gap-3 p-4 md:grid-cols-4">
        {[
          ["Today", "Wednesday", "Peak activity"],
          ["Events", "28", "Across all branches"],
          ["Conflicts", "4", "Needs review"],
          ["Free rooms", "7", "Available now"]
        ].map(([label, value, meta]) => (
          <div key={label as string} className="rounded-xl border border-border bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label as string}</p>
            <p className="mt-2 text-2xl font-semibold tracking-normal">{value as string}</p>
            <p className="mt-2 text-sm text-muted">{meta as string}</p>
          </div>
        ))}
      </Card>
      <Card className="p-5">
        <SectionTitle title="Weekly Calendar" action="Room allocation" />
        <div className="mb-4 flex flex-wrap gap-2">
          <Badge tone="ai">Today</Badge>
          <Badge>Week view</Badge>
          <Badge tone="blue">Rooms synced</Badge>
          <Badge tone="good">No critical clashes</Badge>
        </div>
        <div className="grid gap-3 xl:grid-cols-5">
          {days.map((day, dayIndex) => (
            <div key={day} className="min-h-[520px] rounded-xl2 border border-border bg-slate-50/80 p-3">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">{day}</h3>
                <Badge tone={dayIndex === 2 ? "ai" : "neutral"}>{dayIndex === 2 ? "Today" : "Open"}</Badge>
              </div>
              <div className="space-y-3">
                {schedule.slice(0, 3).map(([time, lesson, group, room]) => (
                  <div key={`${day}-${time}`} className="group rounded-xl border border-border bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift">
                    <Badge tone="blue">{time}</Badge>
                    <p className="mt-3 text-sm font-semibold">{lesson}</p>
                    <div className="mt-2 space-y-1 text-xs text-muted">
                      <p className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{group}</p>
                      <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{room}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
