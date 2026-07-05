"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Home, Target, Dna, BarChart3, Zap, ShieldCheck } from "lucide-react";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, twin, persona, splashPlayed, switchPersona } = useApp();

  // If splash hasn't finished, render children directly (allowing splash to take full screen)
  if (!splashPlayed && pathname === "/home") {
    return <>{children}</>;
  }

  // Helper to determine screen title
  const getScreenTitle = () => {
    switch (pathname) {
      case "/home":
        return "Home";
      case "/goals":
        return "Goal Journey";
      case "/twin":
        return "Digital Financial Twin";
      case "/simulate":
        return "What-If Simulator";
      case "/opportunity":
        return "Opportunities";
      case "/recommendation":
        return "Home Plan";
      case "/approve":
        return "Approval Gate";
      case "/progress":
        return "Plan Activated";
      default:
        return "DreamTwin";
    }
  };

  const currentTitle = getScreenTitle();
  const initials = persona === "user_rajesh" ? "RK" : "AK";
  const healthScore = twin?.financialHealthScore || 88;

  const navItems = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/goals", label: "Goals", icon: Target },
    { href: "/twin", label: "Twin", icon: Dna },
    { href: "/simulate", label: "Simulate", icon: BarChart3 },
    { href: "/opportunity", label: "Opportunity", icon: Zap }
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0B1221] text-[#F0F4FF] select-none font-sans">
      {/* HEADER (56px) */}
      <header className="h-[56px] flex items-center justify-between px-4 bg-[#0B2C5E] border-none shrink-0 z-30">
        {/* Left Section */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-cyan-dt/20 border border-cyan-dt/40 flex items-center justify-center font-bold text-cyan-dt">
            DT
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-wide">DreamTwin</span>
            <span className="text-[10px] text-text-gray font-medium -mt-1">Powered by SBI YONO</span>
          </div>
        </div>

        {/* Center Title */}
        <div className="text-sm font-semibold tracking-wide text-text-white truncate">
          {currentTitle}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Persona Switcher */}
          <div className="flex bg-[#0F1A2E] rounded border border-border-blue text-[10px] overflow-hidden">
            <button
              onClick={() => switchPersona("user_rajesh")}
              className={`px-2 py-1 transition-colors ${
                persona === "user_rajesh" ? "bg-sbi-blue text-text-white font-semibold" : "text-text-gray hover:text-text-white"
              }`}
            >
              Rajesh
            </button>
            <button
              onClick={() => switchPersona("user_ananya")}
              className={`px-2 py-1 transition-colors ${
                persona === "user_ananya" ? "bg-sbi-blue text-text-white font-semibold" : "text-text-gray hover:text-text-white"
              }`}
            >
              Ananya
            </button>
          </div>

          {/* Health Badge */}
          <div className="flex items-center gap-1 bg-background px-2 py-0.5 rounded-full border border-border-blue text-[11px] font-semibold text-cyan-dt">
            <span>{healthScore}</span>
            <span className="text-green-dt text-[8px] animate-pulse">●</span>
          </div>

          {/* User Avatar */}
          <div className="w-7 h-7 rounded-full bg-sbi-blue text-[11px] font-bold flex items-center justify-center border border-cyan-dt/30 text-text-white">
            {initials}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-hidden relative">
        {children}
      </main>

      {/* BOTTOM NAVIGATION (60px) */}
      <nav className="h-[60px] bg-[#0B2C5E] flex items-center justify-around border-none px-2 shrink-0 z-30">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center w-16 h-full relative transition-colors"
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-cyan-dt" : "text-text-gray hover:text-text-white"}`} />
              <span className={`text-[10px] font-medium mt-1 ${isActive ? "text-cyan-dt" : "text-text-gray"}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-cyan-dt" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* DEMO BANNER (28px) */}
      <footer className="h-[28px] bg-background border-t border-border-blue flex items-center justify-center text-[10px] text-text-gray font-mono tracking-wide shrink-0">
        Demo Mode · Persona: {persona === "user_rajesh" ? "Rajesh Kumar" : "Ananya Sharma"} · HOME_READINESS trigger active · Confidence: 0.85
      </footer>
    </div>
  );
}
