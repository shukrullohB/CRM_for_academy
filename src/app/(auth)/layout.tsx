import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ClientProviders } from "@/components/ClientProviders";

export const metadata: Metadata = {
  title: "Sign in — Maktab OS",
  description: "Sign in to your Maktab OS account.",
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <ClientProviders>{children}</ClientProviders>;
}
