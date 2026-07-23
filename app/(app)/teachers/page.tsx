"use client";

import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock3, Mail, Phone, ShieldCheck, Star, Upload, Users } from "lucide-react";
import { Badge, Button, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";
import { teachers } from "@/lib/data";

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function Page() {
	return (
		<div className="space-y-5">
			<PageHeader
				eyebrow="People operations"
				title="Teachers"
				description="Teacher directory, workload, attendance, availability and school communication in one clean operational view."
				actions={<><Button variant="ghost" onClick={() => alert("Import staff feature coming soon")}><Upload className="h-4 w-4" /> Import staff</Button><Button onClick={() => alert("Add teacher feature coming soon")}>Add teacher</Button></>}
			/>

			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<Stat label="Teachers" value="126" icon={Users} detail="Active staff" trend="+4" />
				<Stat label="Attendance" value="94%" icon={CheckCircle2} tone="good" detail="This month" trend="Stable" />
				<Stat label="On leave" value="23" icon={Clock3} tone="warn" detail="Planned and sick leave" trend="Review" />
				<Stat label="Available today" value="81" icon={CalendarDays} tone="ai" detail="Ready for classes" trend="Live" />
			</div>

			<div className="grid gap-4 xl:grid-cols-[.95fr_1.05fr]">
				<Card className="p-5">
					<SectionTitle title="Teacher Directory" action="View all" />
					<div className="space-y-3">
						{teachers.map(([name, subject, classes, attendance, salary]) => (
							<Link key={name} href={`/teachers/${slugify(name)}`} className="group block rounded-xl border border-border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift">
								<div className="flex items-start justify-between gap-3">
									<div>
										<p className="text-sm font-semibold">{name}</p>
										<p className="mt-1 text-xs text-muted">{subject} · {classes}</p>
									</div>
									<Badge tone="good">{attendance}</Badge>
								</div>
								<div className="mt-4 flex flex-wrap gap-2">
									<Badge tone="blue">Salary {salary}</Badge>
									<Badge>Assigned</Badge>
									<Badge tone="ai">Active</Badge>
								</div>
							</Link>
						))}
					</div>
				</Card>

				<Card className="p-5">
					<SectionTitle title="Workload & Communication" action="Open profile" />
					<div className="grid gap-3 md:grid-cols-2">
						{[
							[ShieldCheck, "Compliance", "All documents verified"],
							[Mail, "Messages", "12 unread staff updates"],
							[Phone, "Calls", "3 parent follow-ups"],
							[Star, "Review score", "4.9 average rating"]
						].map(([Icon, title, copy]) => (
							<div key={title as string} className="rounded-xl border border-border bg-slate-50 p-4">
								<Icon className="h-4 w-4 text-primary" />
								<p className="mt-3 text-sm font-semibold">{title as string}</p>
								<p className="mt-2 text-sm leading-6 text-muted">{copy as string}</p>
							</div>
						))}
					</div>
					<div className="mt-4 rounded-xl border border-violet-100 bg-violet-50 p-4">
						<p className="text-sm font-semibold">Operational note</p>
						<p className="mt-1 text-sm text-slate-700">2 teachers have load conflicts next week. One substitute can be assigned automatically.</p>
					</div>
				</Card>
			</div>
		</div>
	);
}
