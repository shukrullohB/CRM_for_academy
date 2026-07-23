import { X } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function DialogPreview() {
  return (
    <div className="rounded-xl2 border border-border bg-slate-50 p-4">
      <div className="mx-auto max-w-md rounded-xl2 border border-border bg-white p-5 shadow-soft">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold">Confirm payment reminder</h3>
            <p className="mt-1 text-sm leading-6 text-muted">Send a polite bilingual reminder to 12 guardians with overdue invoices.</p>
          </div>
          <button className="rounded-xl border border-border p-2 transition hover:bg-slate-50" aria-label="Close dialog preview"><X className="h-4 w-4" /></button>
        </div>
        <div className="rounded-xl border border-border bg-slate-50 p-3 text-sm text-slate-700">AI has personalized tone, child name, amount due and payment method for each recipient.</div>
        <div className="mt-4 flex justify-end gap-2"><Button variant="ghost">Review</Button><Button>Send</Button></div>
      </div>
    </div>
  );
}
