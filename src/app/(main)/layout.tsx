import type { ReactNode } from "react";
import { ClientProviders } from "@/components/ClientProviders";
import Shell from "@/components/Shell";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <ClientProviders>
      <Shell>{children}</Shell>
    </ClientProviders>
  );
}
