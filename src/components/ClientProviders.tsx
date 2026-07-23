"use client";
import { ToastProvider } from "./ui";
import { AuthProvider } from "@/lib/auth-client";

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>{children}</AuthProvider>
    </ToastProvider>
  );
}
