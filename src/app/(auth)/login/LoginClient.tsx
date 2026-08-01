"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, BookOpenCheck, CheckCircle2, Crown, Eye, EyeOff, GraduationCap, KeyRound,
  Loader2, Lock, Mail, ShieldCheck, Sparkles,
} from "lucide-react";
import { useAuth } from "@/lib/auth-client";

const demoAccounts = [
  {
    role: "owner" as const,
    label: "Owner",
    email: "owner@maktab.uz",
    pass: "owner123",
    icon: Crown,
    desc: "Full access — finance, staff, classes, reports & school settings.",
  },
  {
    role: "manager" as const,
    label: "Manager",
    email: "manager@maktab.uz",
    pass: "manager123",
    icon: ShieldCheck,
    desc: "School operations — students, classes, attendance, homework, payments.",
  },
  {
    role: "student" as const,
    label: "Student",
    email: "student@maktab.uz",
    pass: "student123",
    icon: GraduationCap,
    desc: "My portal — schedule, homework, grades, attendance & fee status.",
  },
  {
    role: "teacher" as const,
    label: "Teacher",
    email: "teacher@maktab.uz",
    pass: "teacher123",
    icon: BookOpenCheck,
    desc: "My classes — homework, grades, attendance & exam results.",
  },
];

export default function LoginClient() {
  const router = useRouter();
  const { user, loading, login } = useAuth();

  const [view, setView] = useState<"signin" | "forgot">("signin");
  const [role, setRole] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setBusy(true);
    const res = await login(email.trim().toLowerCase(), password, remember);
    setBusy(false);

    if (!res.ok) {
      setError(res.error ?? "Sign-in failed. Check your credentials.");
      return;
    }

    // Login succeeded — AuthProvider sets user, useEffect above will redirect
    // But we also do a direct redirect for speed:
    const r = res.user?.role;
    if (r === "teacher") { router.replace("/homework"); }
    else { router.replace("/"); }
  };

  const submitForgot = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await fetch("/api/auth/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: forgotEmail.trim().toLowerCase() }),
    }).catch(() => {});
    setBusy(false);
    setForgotSent(true);
  };

  return (
    <div className="flex min-h-screen">
      {/* left brand panel */}
      <div className="chalk-bg relative hidden w-[46%] flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gold-400/15 blur-2xl" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-pine-500/20 blur-2xl" />

        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400 text-pine-950 shadow-[0_6px_20px_-4px_rgb(247_155_17/0.8)]">
            <GraduationCap size={22} strokeWidth={2.4} />
          </span>
          <div>
            <p className="font-display text-xl font-extrabold tracking-tight">Maktab OS</p>
            <p className="font-mono text-[9.5px] tracking-[0.2em] text-pine-300 uppercase">School command center</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-gold-300 uppercase">Maktab-42 · Tashkent</p>
          <h1 className="font-display mt-3 text-[40px] leading-[1.05] font-extrabold tracking-tight">
            Run the whole school day from one desk.
          </h1>
          <p className="mt-4 text-[14px] leading-relaxed text-pine-200">
            Attendance, grades, fees, homework and family chat — with an AI copilot
            that reads your live school data.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {["307 students", "87% attendance today", "263M so'm collected", "AI Studio inside"].map((t) => (
              <span key={t} className="rounded-full border border-white/15 bg-white/6 px-3 py-1.5 font-mono text-[10.5px] font-bold text-pine-100">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2.5 text-[11px] text-pine-300">
          <Sparkles size={13} className="text-gold-300" />
          Role-based access · scrypt-hashed passwords
        </div>
      </div>

      {/* right form panel */}
      <div className="flex flex-1 items-center justify-center bg-paper px-4 py-10 sm:px-8">
        <div className="anim-rise w-full max-w-105">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-900 text-gold-400">
              <GraduationCap size={20} />
            </span>
            <p className="font-display text-lg font-extrabold text-ink">Maktab OS</p>
          </div>

          <div className="lift rounded-2xl border border-line bg-white p-6 sm:p-8">
            {view === "signin" ? (
              <>
                <h2 className="font-display text-[24px] font-extrabold tracking-tight text-ink">Sign in</h2>
                <p className="mt-1 text-[13px] text-ink/50">Choose a role or enter your school account.</p>

                <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                  {demoAccounts.map((a) => {
                    const Icon = a.icon;
                    const active = role === a.role;
                    return (
                      <button key={a.role} type="button"
                        onClick={() => { setRole(a.role); setEmail(a.email); setPassword(a.pass); setError(null); }}
                        className={`group flex flex-col items-center gap-1.5 rounded-xl border px-1.5 py-2.5 transition-all duration-200 ${
                          active
                            ? "border-pine-600 bg-pine-50 shadow-sm"
                            : "border-line bg-white hover:-translate-y-0.5 hover:border-pine-300 hover:shadow-sm"
                        }`}
                        aria-pressed={active}>
                        <span className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                          active ? "bg-pine-700 text-white" : "bg-paper text-ink/45 group-hover:text-pine-700"
                        }`}>
                          <Icon size={15} strokeWidth={2.3} />
                        </span>
                        <span className={`text-[10.5px] font-bold ${active ? "text-pine-800" : "text-ink/55"}`}>
                          {a.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 flex h-4 items-center gap-1 text-[11px] text-ink/45">
                  {role
                    ? <>{demoAccounts.find((a) => a.role === role)?.label} view — {demoAccounts.find((a) => a.role === role)?.desc}</>
                    : "Pick a demo role to fill the form below."}
                </p>

                {error && (
                  <div className="anim-pop mb-4 flex items-start gap-2.5 rounded-xl border border-coral-200 bg-coral-50 px-3.5 py-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-coral-100 text-coral-600">!</span>
                    <p className="text-[12.5px] font-semibold text-coral-700">{error}</p>
                  </div>
                )}

                <form onSubmit={submit} className="space-y-3.5">
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Email</span>
                    <div className="relative">
                      <Mail size={15} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/35" />
                      <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }}
                        placeholder="you@maktab.uz" autoComplete="email" autoFocus
                        className="h-11 w-full rounded-xl border border-line bg-paper/40 pl-10 pr-3.5 text-[14px] outline-none transition-all focus:border-pine-400 focus:bg-white focus:ring-4 focus:ring-pine-100" />
                    </div>
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink/40 uppercase">Password</span>
                    <div className="relative">
                      <Lock size={15} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/35" />
                      <input type={showPass ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }}
                        placeholder="••••••••" autoComplete="current-password"
                        className="h-11 w-full rounded-xl border border-line bg-paper/40 px-3.5 pl-10 pr-11 text-[14px] outline-none transition-all focus:border-pine-400 focus:bg-white focus:ring-4 focus:ring-pine-100" />
                      <button type="button" onClick={() => setShowPass((s) => !s)}
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-ink/35 transition-colors hover:text-pine-700">
                        {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </label>

                  <div className="flex items-center justify-between pt-0.5">
                    <button type="button" onClick={() => setRemember((r) => !r)} className="group flex items-center gap-2">
                      <span className={`flex h-4.5 w-4.5 items-center justify-center rounded-md border transition-all duration-200 ${
                        remember ? "border-pine-700 bg-pine-700 text-white" : "border-line bg-white group-hover:border-pine-400"
                      }`}>
                        {remember && <CheckCircle2 size={11} strokeWidth={3.5} />}
                      </span>
                      <span className="text-[12.5px] font-semibold text-ink/65">Remember me</span>
                    </button>
                    <button type="button" onClick={() => { setView("forgot"); setForgotSent(false); setError(null); }}
                      className="text-[12.5px] font-bold text-lake-600 transition-colors hover:text-lake-700 hover:underline">
                      Forgot password?
                    </button>
                  </div>

                  <button type="submit" disabled={busy}
                    className="flex h-11.5 w-full items-center justify-center gap-2 rounded-xl bg-pine-900 text-[14px] font-extrabold text-white shadow-sm transition-all duration-200 hover:bg-pine-700 hover:shadow-lg active:scale-[0.99] disabled:opacity-60">
                    {busy ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={15} />}
                    {busy ? "Signing in…" : "Sign in"}
                  </button>
                </form>

                <div className="mt-5 rounded-xl border border-line bg-paper/60 p-3">
                  <p className="mb-2 font-mono text-[9px] font-bold tracking-[0.16em] text-ink/40 uppercase">Demo accounts — click to fill</p>
                  <div className="flex flex-wrap gap-1.5">
                    {demoAccounts.map((a) => (
                      <button key={a.role} onClick={() => { setEmail(a.email); setPassword(a.pass); setError(null); }}
                        className="rounded-lg border border-line bg-white px-2.5 py-1 text-[10.5px] font-bold text-ink/60 transition-all hover:-translate-y-0.5 hover:border-pine-400 hover:text-pine-800 hover:shadow-sm">
                        {a.role}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <button onClick={() => setView("signin")} className="mb-4 flex items-center gap-1.5 text-[12px] font-bold text-ink/50 transition-colors hover:text-pine-800">
                  <ArrowLeft size={13} /> Back to sign in
                </button>
                <h2 className="font-display text-[24px] font-extrabold tracking-tight text-ink">Reset password</h2>
                <p className="mt-1 text-[13px] text-ink/50">We'll email you a secure reset link.</p>

                {forgotSent ? (
                  <div className="anim-pop mt-5 rounded-xl border border-pine-200 bg-pine-50 p-4">
                    <p className="flex items-center gap-2 text-[13px] font-bold text-pine-800">
                      <CheckCircle2 size={15} /> Check your inbox
                    </p>
                    <p className="mt-1 text-[12px] leading-snug text-pine-700/80">
                      If an account exists for <span className="font-bold">{forgotEmail}</span>, a reset link is on its way.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={submitForgot} className="mt-5 space-y-3.5">
                    <div className="relative">
                      <Mail size={15} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/35" />
                      <input type="email" required value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="you@maktab.uz"
                        className="h-11 w-full rounded-xl border border-line bg-paper/40 pl-10 pr-3.5 text-[14px] outline-none transition-all focus:border-pine-400 focus:bg-white focus:ring-4 focus:ring-pine-100" />
                    </div>
                    <button type="submit" disabled={busy}
                      className="flex h-11.5 w-full items-center justify-center gap-2 rounded-xl bg-pine-900 text-[14px] font-extrabold text-white transition-all hover:bg-pine-700 active:scale-[0.99] disabled:opacity-60">
                      {busy ? <Loader2 size={16} className="animate-spin" /> : "Send reset link"}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>

          <p className="mt-4 text-center font-mono text-[10px] text-ink/35">
            Protected area · role-based access · Maktab-42
          </p>
        </div>
      </div>
    </div>
  );
}
