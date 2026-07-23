import { CalendarDays, FileText, HeartPulse, Phone, QrCode, ShieldCheck, Star, UserRound, WalletCards } from "lucide-react";
import { AttendanceChart, GradeDistributionChart } from "@/components/charts";
import { Badge, Button, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";

export default function StudentProfilePage() {
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Student profile"
        title="Aisha Karimova"
        description="A complete 360-degree student view with guardian, medical details, attendance, homework, grades, payments, documents, notes and timeline."
        actions={<><Button variant="ghost">Transfer</Button><Button>Promote</Button></>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Attendance" value="96%" icon={CalendarDays} tone="good" detail="Current month" trend="+3%" />
        <Stat label="Average Grade" value="A" icon={Star} detail="Top 8% cohort" trend="+5%" />
        <Stat label="Payment Balance" value="$0" icon={WalletCards} tone="good" detail="No overdue fees" trend="Clear" />
        <Stat label="Documents" value="14" icon={FileText} tone="ai" detail="All verified" trend="Ready" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[.8fr_1.2fr]">
        <Card className="p-5">
          <SectionTitle title="Identity & Guardian" action="Edit" />
          <div className="space-y-3 text-sm">
            {[
              [UserRound, "Program", "Grade 8A · Cambridge Math"],
              [ShieldCheck, "Guardian", "Nodira Karimova"],
              [Phone, "Phone", "+998 90 222 18 44"],
              [HeartPulse, "Medical", "Mild pollen allergy"],
              [QrCode, "QR ID", "STU-AC-0842"]
            ].map(([Icon, label, value]) => (
              <div key={label as string} className="flex items-center gap-3 rounded-xl border border-border bg-white p-3 shadow-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-primary"><Icon className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label as string}</p>
                  <p className="font-medium">{value as string}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Attendance & Grade Analytics" />
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="h-[240px]"><AttendanceChart /></div>
            <div className="h-[240px]"><GradeDistributionChart /></div>
          </div>
        </Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        {[
          ["Timeline", ShieldCheck, "Enrolled, moved to Grade 8A, received certificate, parent meeting completed."],
          ["Homework", FileText, "18 submitted, 1 pending, 3 with teacher feedback and AI writing notes."],
          ["Wellbeing", HeartPulse, "No critical alerts. Counselor note recommends math enrichment group."]
        ].map(([title, Icon, copy]) => (
          <Card key={title as string} className="p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-primary"><Icon className="h-5 w-5" /></span>
            <h3 className="font-semibold">{title as string}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{copy as string}</p>
            <div className="mt-4"><Badge tone="blue">Production-ready section</Badge></div>
          </Card>
        ))}
      </div>
    </div>
  );
}
