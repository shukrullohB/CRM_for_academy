import { Bell, Building2, Cog, Globe2, KeyRound, Lock, ShieldCheck, Users } from "lucide-react";
import { Badge, Button, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";

export default function Page() {
  const sections = [
    ["School identity", "Logo, colors, branch names and brand language", "Published"],
    ["Roles & permissions", "8 roles, 42 permissions, scoped access", "Review ready"],
    ["Security", "2FA, password policy, trusted devices", "Protected"],
    ["Integrations", "Google, Microsoft, payments and messaging", "Synced"]
  ] as const;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Workspace control"
        title="Settings"
        description="School-level configuration for identity, access control, security, integrations and notification rules."
        actions={<><Button variant="ghost">Export config</Button><Button>Save changes</Button></>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Roles" value="8" icon={Users} detail="Admin, finance, teacher and manager" trend="Stable" />
        <Stat label="Integrations" value="6" icon={Globe2} tone="good" detail="Connected services" trend="Synced" />
        <Stat label="Security score" value="94" icon={ShieldCheck} tone="ai" detail="Internal assessment" trend="Healthy" />
        <Stat label="Alerts" value="3" icon={Bell} tone="warn" detail="Needs attention" trend="Review" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[.95fr_1.05fr]">
        <Card className="p-5">
          <SectionTitle title="Core Configuration" action="School profile" />
          <div className="space-y-3">
            {sections.map(([title, meta, badge]) => (
              <div key={title} className="rounded-xl border border-border bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-xs text-muted">{meta}</p>
                  </div>
                  <Badge tone={badge === "Protected" ? "good" : badge === "Synced" ? "blue" : badge === "Review ready" ? "warn" : "ai"}>{badge}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <SectionTitle title="Security & Access" action="Audit log" />
          <div className="grid gap-3 md:grid-cols-2">
            {[
              [Building2, "Branch scope", "Users can be limited by school or department"],
              [KeyRound, "Password policy", "Minimum length, rotation and lockout rules"],
              [Lock, "Session control", "Device list and active session management"],
              [Cog, "Admin controls", "Approval rules and configuration ownership"]
            ].map(([Icon, title, copy]) => (
              <div key={title as string} className="rounded-xl border border-border bg-slate-50 p-4">
                <Icon className="h-4 w-4 text-primary" />
                <p className="mt-3 text-sm font-semibold">{title as string}</p>
                <p className="mt-2 text-sm leading-6 text-muted">{copy as string}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">Notifications</p>
                <p className="mt-1 text-sm text-slate-700">Billing reminders, absence alerts, staff updates and security warnings.</p>
              </div>
              <Badge tone="ai">AI assisted</Badge>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="ghost">Brand kit</Button>
            <Button variant="ghost">Permission matrix</Button>
            <Button variant="ghost">Connected apps</Button>
            <Button variant="ghost">Audit trail</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
