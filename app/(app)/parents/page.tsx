import { Bell, FileText, MessageCircle, Phone, ShieldCheck, Users } from "lucide-react";
import { Badge, Button, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";

const parents = [
	["Grade 8A Parents", "28 guardians", "12 unread", "Meeting booked"],
	["IELTS B2 Parents", "14 guardians", "5 unread", "Invoice follow-up"],
	["Robotics 1 Guardians", "9 guardians", "2 unread", "Consent pending"],
	["SAT Advanced Parents", "11 guardians", "0 unread", "All clear"]
] as const;

export default function Page() {
	return (
		<div className="space-y-5">
			<PageHeader
				eyebrow="Family communication"
				title="Parents"
				description="Guardians, communication history, billing status, meetings and consent workflows in one organized view."
				actions={<><Button variant="ghost">Export contacts</Button><Button>Message parent</Button></>}
			/>

			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<Stat label="Guardians" value="1,482" icon={Users} detail="Active contacts" trend="+6%" />
				<Stat label="Unread" value="92" icon={MessageCircle} tone="warn" detail="Replies pending" trend="Needs response" />
				<Stat label="Meetings" value="38" icon={Phone} tone="good" detail="This month" trend="Scheduled" />
				<Stat label="Urgent notes" value="11" icon={Bell} tone="ai" detail="AI highlighted" trend="Review" />
			</div>

			<div className="grid gap-4 xl:grid-cols-[.95fr_1.05fr]">
				<Card className="p-5">
					<SectionTitle title="Parent Groups" action="View all" />
					<div className="space-y-3">
						{parents.map(([name, guardians, unread, state]) => (
							<div key={name} className="rounded-xl border border-border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift">
								<div className="flex items-start justify-between gap-3">
									<div>
										<p className="text-sm font-semibold">{name}</p>
										<p className="mt-1 text-xs text-muted">{guardians} · {unread}</p>
									</div>
									<Badge tone={state === "All clear" ? "good" : state === "Invoice follow-up" ? "warn" : "blue"}>{state}</Badge>
								</div>
							</div>
						))}
					</div>
				</Card>

				<Card className="p-5">
					<SectionTitle title="Billing & Consent" action="Open conversation" />
					<div className="grid gap-3 md:grid-cols-2">
						{[
							[ShieldCheck, "Consent forms", "4 pending signatures"],
							[FileText, "Invoices", "3 overdue reminders"],
							[MessageCircle, "Message templates", "Bilingual drafts ready"],
							[Phone, "Meetings", "5 calls scheduled" ]
						].map(([Icon, title, copy]) => (
							<div key={title as string} className="rounded-xl border border-border bg-slate-50 p-4">
								<Icon className="h-4 w-4 text-primary" />
								<p className="mt-3 text-sm font-semibold">{title as string}</p>
								<p className="mt-2 text-sm leading-6 text-muted">{copy as string}</p>
							</div>
						))}
					</div>
					<div className="mt-4 rounded-xl border border-violet-100 bg-violet-50 p-4">
						<p className="text-sm font-semibold">Communication insight</p>
						<p className="mt-1 text-sm text-slate-700">AI has drafted replies for the three most urgent parent questions and queued them for approval.</p>
					</div>
				</Card>
			</div>
		</div>
	);
}
