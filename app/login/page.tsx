import Link from "next/link";
import { Building2, GraduationCap, Lock, Mail, Moon, ShieldCheck, Sparkles } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";

export default function Page() {
  return (
    <main className="grid min-h-screen bg-slate-950 p-4 lg:grid-cols-[1.05fr_.95fr] lg:p-6">
      <section className="surface-grid relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-xl2 border border-white/10 p-8 text-white shadow-soft">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_14%,rgba(37,99,235,.46),transparent_30%),radial-gradient(circle_at_82%_34%,rgba(124,58,237,.30),transparent_32%),linear-gradient(180deg,rgba(15,23,42,.8),rgba(15,23,42,.96))]" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/12"><GraduationCap className="h-5 w-5" /></div>
          <div>
            <p className="font-semibold">AcademyOS</p>
            <p className="text-sm text-slate-300">Premium School CRM</p>
          </div>
        </div>

        <div className="relative z-10 max-w-2xl space-y-6">
          <div className="flex flex-wrap gap-2">
            <Badge tone="ai">Secure role-based access</Badge>
            <Badge tone="blue">Multi-branch ready</Badge>
            <Badge tone="good">Audit logged</Badge>
          </div>
          <div>
            <h1 className="max-w-xl text-5xl font-semibold leading-tight tracking-normal">A polished doorway for every school role.</h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">Designed as a client-ready entry point for admins, managers, teachers and finance teams, with SSO, 2FA, audit trails and org-aware access cues.</p>
          </div>
          <div className="grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              [Building2, "Branch switching"],
              [ShieldCheck, "2FA and security"],
              [Sparkles, "AI-assisted access review"]
            ].map(([Icon, label]) => (
              <div key={label as string} className="rounded-xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                <Icon className="h-4 w-4 text-violet-200" />
                <p className="mt-3 text-sm font-medium">{label as string}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center p-4 lg:p-6">
        <Card className="w-full max-w-md p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Welcome back</h2>
              <p className="mt-1 text-sm text-muted">Sign in to the AcademyOS workspace.</p>
            </div>
            <button className="rounded-xl border border-border p-2 shadow-sm transition hover:bg-slate-50" aria-label="Theme toggle">
              <Moon className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-5 rounded-xl border border-border bg-slate-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Demo workspace</p>
            <div className="mt-2 flex items-center justify-between gap-3 text-sm">
              <span className="font-medium">Academy London</span>
              <Badge tone="blue">Active</Badge>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">Email</span>
              <span className="flex h-11 items-center gap-2 rounded-xl border border-border bg-slate-50 px-3 shadow-inner"><Mail className="h-4 w-4 text-muted" /><input className="flex-1 bg-transparent text-sm outline-none" placeholder="owner@academy.uz" /></span>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">Password</span>
              <span className="flex h-11 items-center gap-2 rounded-xl border border-border bg-slate-50 px-3 shadow-inner"><Lock className="h-4 w-4 text-muted" /><input className="flex-1 bg-transparent text-sm outline-none" placeholder="••••••••" type="password" /></span>
            </label>

            <Link href="/dashboard" className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(15,23,42,0.18)] transition hover:-translate-y-0.5 hover:bg-slate-900">
              <ShieldCheck className="h-4 w-4" /> Login
            </Link>

            <div className="grid grid-cols-2 gap-3">
              <button className="rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:bg-slate-50">Google</button>
              <button className="rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:bg-slate-50">Microsoft</button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between text-sm">
            <Link className="font-semibold text-primary" href="/forgot-password">Forgot password?</Link>
            <Link className="font-semibold text-primary" href="/reset-password">Reset</Link>
          </div>

          <div className="mt-5 rounded-xl border border-violet-100 bg-violet-50 p-3 text-sm text-slate-700">
            <Sparkles className="mb-2 h-4 w-4 text-ai" /> AI watches for suspicious access patterns and flags risky sign-ins before they spread.
          </div>
        </Card>
      </section>
    </main>
  );
}
