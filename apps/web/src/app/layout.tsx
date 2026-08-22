import type { Metadata } from "next";
import { AntdProvider } from "@/components/providers/AntdProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Sales Agent | B2B Lead Intelligence Platform for Textile Factories",
  description: "Autonomous B2B buyer discovery, semantic product matching, and human-in-the-loop cold outreach for garment manufacturers."
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090d16] text-slate-100 antialiased selection:bg-blue-500 selection:text-white">
        <AntdProvider>
          {children}
        </AntdProvider>
      </body>
    </html>
  );
}
