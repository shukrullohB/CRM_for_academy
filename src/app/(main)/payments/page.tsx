import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { ensureSeed, getSessionUser } from "@/lib/auth";
import PaymentsClient from "./PaymentsClient";

export default async function PaymentsPage() {
  await ensureSeed();
  const user = await getSessionUser();
  if (!user) redirect("/login");

  if (user.role !== "manager" && user.role !== "owner") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-coral-50 text-coral-500">
          <ShieldAlert size={30} />
        </span>
        <h1 className="font-display mt-5 text-2xl font-extrabold tracking-tight text-ink">Owner & managers only</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/55">
          The Payments module contains sensitive financial data and is restricted to the
          <span className="font-bold text-ink"> Owner</span> and
          <span className="font-bold text-ink"> Manager</span> roles. You are signed in as
          <span className="font-bold capitalize"> {user.role}</span>. Ask the school administrator if you need access.
        </p>
        <Link href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-pine-900 px-4 py-2.5 text-[13px] font-bold text-white transition-all hover:bg-pine-700 hover:shadow active:scale-95">
          <ArrowLeft size={14} /> Back to dashboard
        </Link>
      </div>
    );
  }

  return <PaymentsClient />;
}
