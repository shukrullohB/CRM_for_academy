"use client";

import Link from "next/link";
import { Download, Filter, MoreHorizontal, Plus, Search, Upload, UserRoundCheck } from "lucide-react";
import { StudentsTable } from "@/components/tables";
import { Badge, Button, Card, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { students } from "@/lib/data";
import { initials } from "@/lib/utils";
import { useState } from "react";

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function StudentsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.group} ${student.guardian} ${student.program}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Student lifecycle"
        title="Students"
        description="Directory, profiles, guardians, attendance, grades, homework, payments, documents, QR codes, transfer and promotion workflows."
        actions={<><Button variant="ghost"><Upload className="h-4 w-4" /> Import</Button><Button variant="ghost"><Download className="h-4 w-4" /> Export</Button><Button><Plus className="h-4 w-4" /> Add student</Button></>}
      />
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-11 min-w-[360px] flex-1 items-center gap-2 rounded-xl border border-border bg-slate-50/90 px-3 shadow-inner">
            <Search className="h-4 w-4 text-muted" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-full flex-1 bg-transparent text-sm outline-none"
              placeholder="Search students, guardians, phone, ID..."
            />
          </div>
          <Button variant="ghost" onClick={() => alert("Advanced filters coming soon")}>
            <Filter className="h-4 w-4" /> Advanced filters
          </Button>
          <Badge tone="blue">Grade 8A</Badge>
          <Badge>Active only</Badge>
          <Badge tone="warn">Balance due</Badge>
        </div>
      </Card>
      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <Card className="p-5">
          <SectionTitle title="Student Directory" action="Bulk actions" />
          <div className="overflow-hidden rounded-xl2 border border-border bg-white">
            <table className="w-full min-w-[900px] border-separate border-spacing-0 text-sm">
              <thead className="bg-slate-50/80">
                <tr className="text-left text-[11px] uppercase tracking-wide text-muted">
                  {["Student", "Program", "Attendance", "Grade", "Balance", "Status", ""].map((item) => (
                    <th key={item} className="border-b border-border px-4 py-3 font-semibold">{item}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.email} className="group transition hover:bg-blue-50/35">
                    <td className="border-b border-border px-4 py-4">
                      <Link href={`/students/${slugify(student.name)}`} className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white font-semibold shadow-sm">{initials(student.name)}</div>
                        <div>
                          <p className="font-semibold">{student.name}</p>
                          <p className="text-xs text-muted">{student.group} · {student.guardian}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="border-b border-border px-4 py-4 text-slate-700">{student.program}</td>
                    <td className="border-b border-border px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-2 rounded-full bg-primary transition-all duration-300" style={{ width: student.attendance }} />
                        </div>
                        <span className="font-medium">{student.attendance}</span>
                      </div>
                    </td>
                    <td className="border-b border-border px-4 py-4 font-semibold">{student.grade}</td>
                    <td className="border-b border-border px-4 py-4">{student.balance}</td>
                    <td className="border-b border-border px-4 py-4">
                      <Badge tone={student.status === "At risk" ? "bad" : student.status === "Watch" ? "warn" : "good"}>{student.status}</Badge>
                    </td>
                    <td className="border-b border-border px-4 py-4 text-right">
                      <button className="rounded-xl p-2 opacity-60 transition hover:bg-white hover:opacity-100 group-hover:shadow-sm" aria-label={`Open actions for ${student.name}`}>
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-slate-50 p-3 text-sm text-muted">
            <span>Showing 1-{filteredStudents.length} of {students.length} students</span>
            <div className="flex gap-2"><Button variant="ghost" onClick={() => alert("Previous page")}>Previous</Button><Button variant="ghost" onClick={() => alert("Next page")}>Next</Button></div>
          </div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Priority Profiles" action="Open profile" />
          <div className="space-y-3">
            {students.slice(0, 4).map((student) => (
              <Link key={student.email} href={`/students/${slugify(student.name)}`} className="group block rounded-xl border border-border bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-lift">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white font-semibold shadow-sm">{initials(student.name)}</div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{student.name}</p>
                    <p className="truncate text-xs text-muted">{student.group} · {student.program}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-muted"><UserRoundCheck className="h-3.5 w-3.5" />Attendance {student.attendance}</span>
                  <Badge tone={student.status === "At risk" ? "bad" : student.status === "Watch" ? "warn" : "good"}>{student.status}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
