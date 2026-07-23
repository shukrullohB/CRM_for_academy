import { AlertTriangle, Award, BarChart3, CheckCircle2 } from "lucide-react";
import { GradeDistributionChart } from "@/components/charts";
import { StudentsTable } from "@/components/tables";
import { Button, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";

export default function Page() {
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Academic performance"
        title="Grades"
        description="A premium gradebook for term averages, cohort comparison, intervention queues, exports and quick grading decisions."
        actions={<><Button variant="ghost">Import marks</Button><Button variant="ghost">PDF</Button><Button>Excel export</Button></>}
      />
      <Card className="grid gap-3 p-4 md:grid-cols-4">
        {[
          ["Term", "Q3 2026", "Current grading cycle"],
          ["Pending review", "24", "Needs teacher confirmation"],
          ["At risk", "12", "Intervention required"],
          ["Published", "96", "Visible to parents"],
        ].map(([label, value, meta]) => (
          <div key={label as string} className="rounded-xl border border-border bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label as string}</p>
            <p className="mt-2 text-2xl font-semibold tracking-normal">{value as string}</p>
            <p className="mt-2 text-sm text-muted">{meta as string}</p>
          </div>
        ))}
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Average Grade" value="A-" icon={Award} detail="Across current term" trend="+4%" />
        <Stat label="A Grades" value="38%" icon={BarChart3} tone="good" detail="Top distribution band" trend="+6%" />
        <Stat label="Students At Risk" value="12" icon={AlertTriangle} tone="bad" detail="Need intervention" trend="+2" />
        <Stat label="Graded Today" value="96" icon={CheckCircle2} tone="ai" detail="Teacher workload" trend="Done" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[400px_1fr]">
        <Card className="p-5">
          <SectionTitle title="Grade Distribution" action="Cohorts" />
          <div className="h-[300px]"><GradeDistributionChart /></div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ["Top performers", "38 students"],
              ["Need support", "12 students"],
              ["New marks", "24 this week"],
              ["Published", "96 records"]
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-xl border border-border bg-white p-3 shadow-sm">
                <p className="text-xs text-muted">{label as string}</p>
                <p className="mt-1 text-sm font-semibold">{value as string}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Gradebook" action="Edit table" />
          <div className="mb-4 flex flex-wrap gap-2">
            <Button variant="ghost">Term 3</Button>
            <Button variant="ghost">Grade 8A</Button>
            <Button variant="ghost">Mathematics</Button>
            <Button variant="ghost">At risk</Button>
          </div>
          <StudentsTable />
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              ["Intervention queue", "6 students flagged"],
              ["Publish status", "42% locked"],
              ["Teacher review", "14 pending comments"]
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-xl border border-border bg-slate-50 p-3 text-sm">
                <p className="text-xs text-muted">{label as string}</p>
                <p className="mt-1 font-semibold">{value as string}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
