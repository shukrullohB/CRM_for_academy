import { ArrowLeft, CalendarDays, Mail, Phone, Star, Users } from "lucide-react";
import Link from "next/link";
import { Badge, Button, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";

export default function Page() {
	return (
		<div className="space-y-5">
			<PageHeader
				eyebrow="Teacher profile"
				title="Kamila Rakhimova"
				description="A real detail page for a teacher record with class load, attendance, communication, availability and performance signals."
				actions={<><Button variant="ghost"><ArrowLeft className="h-4 w-4" /> Back to teachers</Button><Button>Assign class</Button></>}
			/>
			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<Stat label="Classes" value="8" icon={Users} detail="Current teaching load" trend="+1" />
				<Stat label="Attendance" value="97%" icon={CalendarDays} tone="good" detail="This term" trend="Stable" />
				<Stat label="Parent Replies" value="94%" icon={Mail} tone="ai" detail="Within 24 hours" trend="Fast" />
				<Stat label="Rating" value="4.9" icon={Star} tone="good" detail="From leadership review" trend="Excellent" />
			</div>
			<div className="grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
				<Card className="p-5">
					<SectionTitle title="Identity & Contact" action="Edit" />
					<div className="space-y-3 text-sm">
						{[
							["Subject", "Mathematics"],
							["Phone", "+998 90 777 21 11"],
							["Email", "kamila.r@academy.uz"],
							["Office", "Room 204"],
							["Availability", "Mon-Fri · 08:00-16:00"]
						].map(([label, value]) => (
							<div key={label} className="rounded-xl border border-border bg-white p-3 shadow-sm">
								<p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
								<p className="mt-1 font-medium">{value}</p>
							</div>
						))}
					</div>
				</Card>
				<Card className="p-5">
					<SectionTitle title="Weekly Schedule" action="Open timetable" />
					<div className="grid gap-3 md:grid-cols-2">
						{[
							["Mon 08:30", "Grade 8A · Algebra"],
							["Tue 10:00", "IELTS B2 · Math support"],
							["Wed 12:30", "Teacher mentoring"],
							["Fri 15:00", "Parent meeting block"]
						].map(([time, lesson]) => (
							<div key={time} className="rounded-xl border border-border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift">
								<p className="text-xs font-semibold uppercase tracking-wide text-muted">{time}</p>
								<p className="mt-2 text-sm font-semibold">{lesson}</p>
							</div>
						))}
					</div>
				</Card>
			</div>
			<div className="grid gap-4 xl:grid-cols-[1fr_.9fr]">
				<Card className="p-5">
					<SectionTitle title="Recent Activity" action="View log" />
					<div className="space-y-3">
						{[
							"Submitted Grade 8A assessment summary",
							"Responded to 12 parent messages",
							"Updated lesson plan for next week",
							"Reviewed 18 homework submissions"
						].map((item) => (
							<div key={item} className="rounded-xl border border-border bg-slate-50 p-3 text-sm text-slate-700">{item}</div>
						))}
					</div>
				</Card>
				<Card className="p-5">
					<SectionTitle title="Workload Snapshot" />
					<div className="space-y-3">
						<div className="flex items-center justify-between rounded-xl border border-border bg-white p-3 text-sm"><span>Classes filled</span><Badge tone="good">94%</Badge></div>
						<div className="flex items-center justify-between rounded-xl border border-border bg-white p-3 text-sm"><span>Upcoming reviews</span><Badge tone="warn">6</Badge></div>
						<div className="flex items-center justify-between rounded-xl border border-border bg-white p-3 text-sm"><span>Open notes</span><Badge tone="blue">2</Badge></div>
						<div className="flex items-center justify-between rounded-xl border border-border bg-white p-3 text-sm"><span>Messages waiting</span><Badge tone="ai">AI summary ready</Badge></div>
					</div>
				</Card>
			</div>
			<Card className="p-5">
				<SectionTitle title="Communication" />
				<div className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 shadow-sm">
					<Phone className="h-4 w-4 text-primary" />
					<div>
						<p className="text-sm font-semibold">Preferred contact channel</p>
						<p className="text-sm text-muted">WhatsApp for urgent updates, email for schedule changes, school chat for internal notes.</p>
					</div>
				</div>
			</Card>
		</div>
	);
}
