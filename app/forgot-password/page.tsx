import Link from "next/link";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export default function Page() {
  return (
    <main className="surface-grid flex min-h-screen items-center justify-center bg-canvas p-6">
      <Card className="w-full max-w-md p-6">
        <Link href="/login" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </Link>
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-primary">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-semibold tracking-normal">Forgot password</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Enter your school email and we’ll send a secure reset code.</p>
        <label className="mt-6 block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">School email</span>
          <span className="focus-within:ring-3 flex h-11 items-center gap-2 rounded-xl border border-border bg-slate-50 px-3 shadow-inner focus-within:border-blue-200">
            <Mail className="h-4 w-4 text-muted" />
            <input className="flex-1 bg-transparent text-sm outline-none" placeholder="owner@academy.uz" />
          </span>
        </label>
        <Link href="/reset-password"><Button className="mt-4 w-full">Send OTP</Button></Link>
      </Card>
    </main>
  );
}
