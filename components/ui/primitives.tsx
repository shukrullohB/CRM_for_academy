import { ArrowRight, LucideIcon, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "bad" | "ai" | "blue" }) {
  const tones = {
    neutral: "border-slate-200 bg-slate-50 text-slate-700",
    good: "border-emerald-100 bg-emerald-50 text-success",
    warn: "border-amber-100 bg-amber-50 text-warning",
    bad: "border-red-100 bg-red-50 text-danger",
    ai: "border-violet-100 bg-violet-50 text-ai",
    blue: "border-blue-100 bg-blue-50 text-primary"
  };
  return <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold leading-none", tones[tone])}>{children}</span>;
}

export function Button({ children, variant = "primary", className, ...props }: { children: React.ReactNode; variant?: "primary" | "ghost" | "soft" | "ai"; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const variants = {
    primary: "bg-primary text-white shadow-[0_10px_24px_rgba(37,99,235,0.20)] hover:bg-blue-700 hover:shadow-[0_12px_28px_rgba(37,99,235,0.25)]",
    ai: "bg-ai text-white shadow-[0_10px_24px_rgba(124,58,237,0.20)] hover:bg-violet-700 hover:shadow-[0_12px_28px_rgba(124,58,237,0.25)]",
    ghost: "border border-border bg-white text-ink shadow-sm hover:border-slate-300 hover:bg-slate-50",
    soft: "bg-slate-100 text-ink hover:bg-slate-200"
  };
  return <button className={cn("focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0", variants[variant], className)} {...props}>{children}</button>;
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn("rounded-xl2 border border-border/90 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_18px_45px_rgba(15,23,42,0.035)]", className)}>{children}</section>;
}

export function SectionTitle({ title, action }: { title: string; action?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold tracking-normal text-ink">{title}</h2>
        <div className="mt-1 h-px w-8 bg-primary/40" />
      </div>
      {action ? <button className="focus-ring inline-flex items-center gap-1 text-sm font-semibold text-primary transition hover:text-blue-700">{action}<ArrowRight className="h-3.5 w-3.5" /></button> : null}
    </div>
  );
}

export function Stat({ label, value, icon: Icon, tone = "blue", detail, trend }: { label: string; value: string; icon: LucideIcon; tone?: "blue" | "ai" | "good" | "warn" | "bad"; detail?: string; trend?: string }) {
  const tones = {
    blue: "border-blue-100 bg-blue-50 text-primary",
    ai: "border-violet-100 bg-violet-50 text-ai",
    good: "border-emerald-100 bg-emerald-50 text-success",
    warn: "border-amber-100 bg-amber-50 text-warning",
    bad: "border-red-100 bg-red-50 text-danger"
  };
  return (
    <Card className="group overflow-hidden p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl border transition group-hover:scale-105", tones[tone])}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 text-[30px] font-semibold leading-none tracking-normal">{value}</p>
      <div className="mt-3 flex items-center justify-between gap-3 text-xs">
        <span className="text-muted">{detail ?? "Live operational data"}</span>
        {trend ? <Badge tone={tone === "bad" ? "bad" : tone === "warn" ? "warn" : "good"}>{trend}</Badge> : null}
      </div>
    </Card>
  );
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description: string; actions?: React.ReactNode }) {
  return (
    <div className="surface-grid relative overflow-hidden rounded-xl2 border border-border/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_22px_55px_rgba(15,23,42,0.045)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-300 to-transparent" />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Badge tone="blue">{eyebrow}</Badge>
          <h1 className="mt-3 max-w-4xl text-[32px] font-semibold leading-tight tracking-normal text-ink">{title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{description}</p>
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl2 border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-ai shadow-sm">
        <Sparkles className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
      {action ? <Button className="mt-4" variant="ghost">{action}</Button> : null}
    </div>
  );
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-3 rounded-xl border border-border bg-white p-3 shadow-sm">
          <div className="skeleton h-10 w-10 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3 w-2/5 rounded-full" />
            <div className="skeleton h-3 w-3/5 rounded-full" />
          </div>
          <div className="skeleton h-7 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}
