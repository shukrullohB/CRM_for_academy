import { CheckCircle2, CreditCard, MoreHorizontal, TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { students, teachers, transactions } from "@/lib/data";
import { initials } from "@/lib/utils";

export function StudentsTable() {
  return (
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
          {students.map((student) => (
            <tr key={student.email} className="group transition hover:bg-blue-50/35">
              <td className="border-b border-border px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white font-semibold shadow-sm">{initials(student.name)}</div>
                  <div>
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-xs text-muted">{student.group} · {student.guardian}</p>
                  </div>
                </div>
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
  );
}

export function TeachersTable() {
  return (
    <div className="space-y-3">
      {teachers.map(([name, subject, classes, attendance, salary]) => (
        <div key={name} className="grid grid-cols-[1fr_140px_120px_140px_96px] items-center gap-3 rounded-xl border border-border bg-white p-3 text-sm shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 font-semibold text-primary">{initials(name)}</div>
            <p className="font-semibold">{name}</p>
          </div>
          <span>{subject}</span>
          <span>{classes}</span>
          <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" />{attendance}</span>
          <span className="font-semibold">{salary}</span>
        </div>
      ))}
    </div>
  );
}

export function TransactionsTable() {
  return (
    <div className="space-y-3">
      {transactions.map(([invoice, name, amount, status, method, date]) => (
        <div key={invoice} className="grid grid-cols-[104px_1fr_96px_96px_96px_80px] items-center gap-3 rounded-xl border border-border bg-white p-3 text-sm shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift">
          <span className="inline-flex items-center gap-2 font-semibold text-primary"><CreditCard className="h-4 w-4" />{invoice}</span>
          <span>{name}</span>
          <span className="font-semibold">{amount}</span>
          <Badge tone={status === "Paid" ? "good" : status === "Overdue" ? "bad" : "warn"}>{status}</Badge>
          <span className="inline-flex items-center gap-1">{status === "Paid" ? <TrendingUp className="h-4 w-4 text-success" /> : <TrendingDown className="h-4 w-4 text-warning" />}{method}</span>
          <span className="text-muted">{date}</span>
        </div>
      ))}
    </div>
  );
}
