import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export default function Page() {
  return (
    <main className="surface-grid flex min-h-screen items-center justify-center bg-canvas p-6">
      <Card className="w-full max-w-md p-6">
        <Link href="/login" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </Link>
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-ai">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-semibold tracking-normal">Reset password</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Verify the OTP and create a new password.</p>
        <div className="mt-6 grid grid-cols-4 gap-2">
          {["", "", "", ""].map((_, index) => (
            <input key={index} className="focus-ring h-12 rounded-xl border border-border bg-slate-50 text-center text-lg font-semibold shadow-inner" maxLength={1} aria-label={`OTP digit ${index + 1}`} />
          ))}
        </div>
        <label className="mt-3 block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">New password</span>
          <span className="flex h-11 items-center gap-2 rounded-xl border border-border bg-slate-50 px-3 shadow-inner">
            <Lock className="h-4 w-4 text-muted" />
            <input className="flex-1 bg-transparent text-sm outline-none" placeholder="Minimum 8 characters" type="password" />
          </span>
        </label>
        <Link href="/login"><Button className="mt-4 w-full">Reset and login</Button></Link>
      </Card>
    </main>
  );
}
