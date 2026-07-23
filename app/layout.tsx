import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AcademyOS CRM",
  description: "Premium school CRM and ERP interface"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
