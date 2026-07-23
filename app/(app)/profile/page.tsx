import { Bell, Globe2, KeyRound, Laptop, ShieldCheck, UserCircle2 } from "lucide-react";
import { Badge, Button, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";

export default function Page() {
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Personal account settings, security, devices, language and notification preferences."
        actions={<><Button variant="ghost">Logout sessions</Button><Button>Save profile</Button></>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Role" value="Owner" icon={UserCircle2} detail="Full workspace access" trend="Active" />
        <Stat label="Devices" value="6" icon={Laptop} tone="good" detail="Trusted devices" trend="Synced" />
        <Stat label="Security" value="2FA" icon={ShieldCheck} tone="ai" detail="Enabled" trend="Protected" />
        <Stat label="Alerts" value="4" icon={Bell} tone="warn" detail="Unread notifications" trend="Review" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[.95fr_1.05fr]">
        <Card className="p-5">
          <SectionTitle title="Personal Details" action="Edit" />
          <div className="space-y-3">
            {[
              ["Full name", "Bakhrom Shukurov"],
              ["Email", "owner@academy.uz"],
              ["Language", "English"],
              ["Timezone", "GMT+5"],
              ["Workspace", "Academy London"]
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
                <p className="mt-1 text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <SectionTitle title="Security & Preferences" action="Sessions" />
          <div className="grid gap-3 md:grid-cols-2">
            {[
              [ShieldCheck, "Two-factor authentication", "Enabled for all sign-ins"],
              [KeyRound, "Password policy", "Strong password required every 90 days"],
              [Globe2, "Language & locale", "English UI with Uzbek contact data"],
              [Bell, "Notifications", "Email and in-app alerts only" ]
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
                <p className="text-sm font-semibold">Account health</p>
                <p className="mt-1 text-sm text-slate-700">Recent login from one device, no abnormal activity, security review passed.</p>
              </div>
              <Badge tone="good">Healthy</Badge>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="ghost">Change password</Button>
            <Button variant="ghost">Manage devices</Button>
            <Button variant="ghost">Notification rules</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
