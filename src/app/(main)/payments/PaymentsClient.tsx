"use client";
import { useEffect, useMemo, useState } from "react";
import {
  Banknote, BellRing, Building2, CreditCard, Download, Landmark, MousePointerClick,
  Plus, Receipt, Send, TrendingUp, Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { revenueByMethod, revenueMonthly } from "@/data/mock";
import type { PayMethod, Payment } from "@/data/mock";
import { Avatar, Badge, Btn, Chip, Modal, PageHead, Reveal, downloadCSV, fmtUZS, useToast } from "@/components/ui";
import { Bars, Donut } from "@/components/charts";

const methodMeta: Record<PayMethod, { color: string; bg: string; icon: LucideIcon }> = {
  Click: { color: "#00A2E8", bg: "bg-[#00A2E8]", icon: MousePointerClick },
  Payme: { color: "#00D1B2", bg: "bg-[#00D1B2]", icon: MousePointerClick },
  Cash: { color: "var(--color-gold-500)", bg: "bg-gold-500", icon: Banknote },
  Card: { color: "var(--color-lake-500)", bg: "bg-lake-500", icon: CreditCard },
  Bank: { color: "var(--color-pine-500)", bg: "bg-pine-500", icon: Landmark },
  Stripe: { color: "#635BFF", bg: "bg-[#635BFF]", icon: Building2 },
};

const methods: ("All" | PayMethod)[] = ["All", "Click", "Payme", "Cash", "Card", "Bank", "Stripe"];

export default function PaymentsClient() {
  const toast = useToast();
  const [method, setMethod] = useState<"All" | PayMethod>("All");
  const [list, setList] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Payment | null>(null);

  useEffect(() => {
    fetch("/api/payments")
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Load failed");
        return r.json();
      })
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
      .then((d) => setList(((d.payments ?? []) as any[]).map((p: any) => ({
        id: p.id, student: p.student, klass: p.klass, item: p.item, amount: p.amount,
        method: p.method as PayMethod, status: p.status as Payment["status"], date: p.date, invoice: p.invoice,
      }))))
      .catch((e) => toast({ title: "Could not load payments", desc: String(e.message ?? e), tone: "error" }))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => list.filter((p) => method === "All" || p.method === method), [list, method]);
  const collected = list.filter((p) => p.status === "paid").reduce((n, p) => n + p.amount, 0);
  const pending = list.filter((p) => p.status === "pending").reduce((n, p) => n + p.amount, 0);
  const overdue = list.filter((p) => p.status === "overdue").reduce((n, p) => n + p.amount, 0);

  const markPaid = async (p: Payment) => {
    const res = await fetch("/api/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, status: "paid" }),
    });
    if (!res.ok) { toast({ title: "Update failed", tone: "error" }); return; }
    setList((l) => l.map((x) => (x.id === p.id ? { ...x, status: "paid" as const, date: "Just now" } : x)));
    setDetail(null);
    toast({ title: "Payment recorded ✓", desc: `${p.student} · ${fmtUZS(p.amount)} · receipt sent`, tone: "success" });
  };

  const MethodBadge = ({ p, large = false }: { p: Payment; large?: boolean }) => {
    const M = methodMeta[p.method];
    const Icon = M.icon;
    return (
      <button
        onClick={(e) => { e.stopPropagation(); setDetail(p); }}
        title={`View ${p.method} payment details`}
        className={`group/m inline-flex items-center gap-1.5 rounded-full font-extrabold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95 ${M.bg} ${
          large ? "px-3.5 py-1.5 text-[12.5px]" : "px-2 py-0.5 text-[9.5px]"
        }`}
      >
        <Icon size={large ? 13 : 10} strokeWidth={2.6} className="transition-transform duration-200 group-hover/m:scale-125" />
        {p.method}
      </button>
    );
  };

  return (
    <>
      <PageHead
        title="Payments"
        sub="Finance dashboard — revenue, pending fees, invoices and transactions · Manager access"
        actions={
          <>
            <Btn icon={Download} onClick={() => {
              downloadCSV("transactions.csv", [
                ["Invoice", "Student", "Class", "Item", "Amount UZS", "Method", "Status", "Date"],
                ...filtered.map((p) => [p.invoice, p.student, p.klass, p.item, p.amount, p.method, p.status, p.date]),
              ]);
              toast({ title: "Transactions exported", tone: "success" });
            }}>Export</Btn>
            <Btn variant="primary" icon={Plus} onClick={() => toast({ title: "Invoice draft created", desc: "October tuition batch · 283 students", tone: "info" })}>
              New Invoice
            </Btn>
          </>
        }
      />

      {/* finance stats */}
      <div className="anim-rise mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { l: "Collected · October", v: loading ? "…" : fmtUZS(collected), d: "▲ 6.5% MoM", icon: Wallet, tone: "bg-pine-50 text-pine-700", chip: "text-pine-700 bg-pine-50" },
          { l: "Pending", v: loading ? "…" : fmtUZS(pending), d: `${list.filter((p) => p.status === "pending").length} invoices`, icon: Banknote, tone: "bg-gold-50 text-gold-700", chip: "text-gold-800 bg-gold-50" },
          { l: "Overdue", v: loading ? "…" : fmtUZS(overdue), d: `${list.filter((p) => p.status === "overdue").length} guardians to call`, icon: BellRing, tone: "bg-coral-50 text-coral-600", chip: "text-coral-600 bg-coral-50" },
          { l: "Collection rate", v: "91%", d: "best in 12 months", icon: TrendingUp, tone: "bg-lake-50 text-lake-700", chip: "text-lake-700 bg-lake-50" },
        ].map((x) => (
          <div key={x.l} className="lift group relative overflow-hidden rounded-2xl border border-line bg-white p-4">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${x.tone}`}><x.icon size={16} /></span>
            <p className="font-display mt-2.5 text-xl leading-none font-extrabold tracking-tight text-ink tabular">{x.v}</p>
            <p className="mt-1 text-[11px] text-ink/45">{x.l}</p>
            <span className={`mt-2 inline-block rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${x.chip}`}>{x.d}</span>
          </div>
        ))}
      </div>

      {/* method filter */}
      <div className="anim-rise mb-4 flex flex-wrap gap-1.5" style={{ animationDelay: "80ms" }}>
        {methods.map((m) => (
          <Chip key={m} active={method === m} onClick={() => setMethod(m)}
            count={m === "All" ? list.length : list.filter((p) => p.method === m).length}>
            {m !== "All" && <span className="h-2 w-2 rounded-full" style={{ background: methodMeta[m as PayMethod].color }} />}
            {m}
          </Chip>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {/* transactions */}
        <Reveal className="xl:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            {loading ? (
              <div className="space-y-2 p-4">{[...Array(7)].map((_, i) => <div key={i} className="shimmer h-12 rounded-xl" />)}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead>
                    <tr className="border-b border-line bg-paper/60 font-mono text-[9.5px] font-bold tracking-[0.12em] text-ink/40 uppercase">
                      <th className="px-4 py-3">Invoice</th>
                      <th className="px-2 py-3">Student · method</th>
                      <th className="px-2 py-3 text-right">Amount</th>
                      <th className="px-2 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p) => (
                      <tr key={p.id} onClick={() => setDetail(p)}
                        className="group cursor-pointer border-b border-line/60 transition-colors last:border-0 hover:bg-pine-50/60">
                        <td className="px-4 py-2.5">
                          <p className="font-mono text-[11px] font-bold text-ink/70">{p.invoice}</p>
                          <p className="text-[10px] text-ink/40">{p.date}</p>
                        </td>
                        <td className="px-2 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={p.student} size={28} />
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 text-[12.5px] leading-tight font-bold text-ink">
                                <span className="truncate">{p.student}</span>
                                <span className="text-ink/25">—</span>
                                <MethodBadge p={p} />
                              </p>
                              <p className="truncate text-[10px] text-ink/45">{p.item} · {p.klass}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-2.5 text-right font-mono text-[12.5px] font-extrabold text-ink tabular">{fmtUZS(p.amount)}</td>
                        <td className="px-2 py-2.5">
                          <Badge tone={p.status === "paid" ? "green" : p.status === "pending" ? "amber" : "red"} dot>{p.status}</Badge>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                            <button title="Receipt"
                              onClick={() => {
                                downloadCSV(`${p.invoice}-receipt.csv`, [["Receipt", p.invoice], ["Student", p.student], ["Item", p.item], ["Amount UZS", p.amount], ["Method", p.method], ["Status", p.status], ["Date", p.date]]);
                                toast({ title: `Receipt ${p.invoice} downloaded`, tone: "success" });
                              }}
                              className="rounded-lg p-1.5 text-ink/40 transition-all hover:scale-110 hover:bg-pine-100 hover:text-pine-800">
                              <Receipt size={14} />
                            </button>
                            {p.status !== "paid" && (
                              <Btn size="sm" variant="primary" onClick={() => markPaid(p)}>Mark paid</Btn>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-xs text-ink/40">No {method} transactions this month.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Reveal>

        {/* analytics */}
        <div className="space-y-4">
          <Reveal delay={60}>
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="font-display mb-1 text-[15px] font-bold text-ink">Revenue · last 12 months</p>
              <p className="mb-2 text-[10.5px] text-ink/45">million so'm per month</p>
              <Bars data={revenueMonthly.map((x) => ({ label: x.m, value: x.v }))} h={130} format={(v) => `${v}M`} color="var(--color-pine-500)" />
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="mb-3 font-display text-[15px] font-bold text-ink">Payment methods</p>
              <div className="flex items-center gap-4">
                <Donut size={110} thickness={15}
                  segments={revenueByMethod.map((m) => ({ label: m.label, value: m.value, color: m.color }))}
                  center={<span className="font-display text-[13px] font-extrabold text-ink">Oct</span>} />
                <div className="flex-1 space-y-1.5">
                  {revenueByMethod.map((m) => (
                    <div key={m.label} className="flex items-center gap-2 text-[11px]">
                      <span className="h-2 w-2 rounded-full" style={{ background: m.color }} />
                      <span className="flex-1 font-semibold text-ink/65">{m.label}</span>
                      <span className="font-mono font-bold text-ink tabular">{m.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-lake-50 p-3 text-[11px] leading-snug text-lake-700">
                <Landmark size={14} className="mt-0.5 shrink-0" />
                <p><span className="font-extrabold">Tip:</span> Click payments settle 2.3× faster than bank transfers — enable auto-invoices with a Click deep-link.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* payment details modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title="Payment details" width="max-w-md">
        {detail && (
          <div>
            <div className="flex items-center gap-3 rounded-xl border border-line bg-paper/50 p-3.5">
              <Avatar name={detail.student} size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-extrabold text-ink">{detail.student}</p>
                <p className="text-[11px] text-ink/50">Class {detail.klass} · {detail.item}</p>
              </div>
              <MethodBadge p={detail} large />
            </div>
            <div className="mt-4 space-y-2.5">
              {[
                ["Invoice", detail.invoice],
                ["Amount", fmtUZS(detail.amount)],
                ["Method", detail.method],
                ["Status", detail.status.toUpperCase()],
                ["Date", detail.date],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-line/60 pb-2 text-[13px] last:border-0">
                  <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-ink/40 uppercase">{k}</span>
                  <span className={`font-bold ${k === "Status" ? (detail.status === "paid" ? "text-pine-700" : detail.status === "pending" ? "text-gold-700" : "text-coral-600") : "text-ink"}`}>{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <Btn className="flex-1" icon={Receipt} onClick={() => toast({ title: `Receipt ${detail.invoice} downloaded`, tone: "success" })}>Receipt</Btn>
              {detail.status !== "paid" && (
                <Btn variant="primary" className="flex-1" icon={Send} onClick={() => markPaid(detail)}>Mark paid</Btn>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
