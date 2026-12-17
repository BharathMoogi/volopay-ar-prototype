import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Volopay AR – Accounts Receivable Demo",
  description:
    "Modern fintech SaaS Accounts Receivable dashboard for tracking invoices, collections, and payment activity.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#f8f7fc] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
