import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "DreamTwin AI — SBI YONO Financial Partner",
  description: "An agentic Digital Financial Twin that continuously models behavior, identifies opportunities, simulates scenarios, and proposes SBI actions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="h-full bg-[#0B1221] text-[#F0F4FF] overflow-hidden">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
