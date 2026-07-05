"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Zap, HelpCircle } from "lucide-react";

export default function OpportunityPage() {
  const router = useRouter();
  const { user, twin } = useApp();

  const isAnanya = user?.id === "user_ananya";
  const name = user?.name?.split(" ")[0] || "Rajesh";

  // Rajesh Signals
  const rajeshSignals = [
    {
      title: "Salary Growth",
      metric: "+22.8% over 2 months",
      desc: "Sustained income growth is the strongest signal",
      color: "border-green-dt bg-[#10B981]/5"
    },
    {
      title: "EMI-to-Income Ratio",
      metric: "10% — well below 35%",
      desc: "You have significant room for a new commitment",
      color: "border-green-dt bg-[#10B981]/5"
    },
    {
      title: "Credit Score",
      metric: "780 — Prime Grade",
      desc: "Qualifies for SBI's lowest home loan rate",
      color: "border-green-dt bg-[#10B981]/5"
    },
    {
      title: "Rent Consistency",
      metric: "18 consecutive months",
      desc: "You've been paying rent — why not own?",
      color: "border-cyan-dt bg-cyan-dt/5"
    }
  ];

  // Ananya Signals
  const ananyaSignals = [
    {
      title: "Income Stability",
      metric: "₹80,000 stable credit",
      desc: "Consistent monthly cash flow verified",
      color: "border-green-dt bg-[#10B981]/5"
    },
    {
      title: "DTI Leverage",
      metric: "0% — No existing EMI debt",
      desc: "Maximized capacity for low-interest financing",
      color: "border-green-dt bg-[#10B981]/5"
    },
    {
      title: "Savings Discipline",
      metric: "43.8% savings rate",
      desc: "Strong reserves to absorb auto expenses",
      color: "border-green-dt bg-[#10B981]/5"
    },
    {
      title: "SIP Consistency",
      metric: "18 months of regular compounding",
      desc: "Proves consistent financial behavior",
      color: "border-cyan-dt bg-cyan-dt/5"
    }
  ];

  const signals = isAnanya ? ananyaSignals : rajeshSignals;
  const scoreTitle = isAnanya ? "AUTO LOAN READINESS SCORE" : "HOME READINESS SCORE";
  const confidence = isAnanya ? 0.80 : 0.85;
  const barWidth = isAnanya ? "80%" : "85%";
  const proposalText = isAnanya
    ? "You may now be ready to purchase your target SUV car with low-interest pre-approval."
    : "You may now be ready to own a home instead of renting.";
  
  const buttonText = isAnanya ? "Build my car plan →" : "Build my home plan →";

  return (
    <div className="h-full flex flex-col bg-[#0B1221] select-none font-sans p-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-y-auto max-w-2xl mx-auto w-full pr-2 space-y-6 justify-center">
        
        {/* Detection Reveal Header */}
        <div className="flex justify-between items-start shrink-0">
          <div className="space-y-1">
            <span className="text-[12px] text-cyan-dt font-semibold tracking-widest uppercase block">
              Agent Alert
            </span>
            <div className="flex items-center gap-2">
              <span className="text-amber-dt text-lg">⚡</span>
              <h2 className="text-xl font-bold text-text-white">DreamTwin detected something.</h2>
            </div>
            <p className="text-sm text-text-gray max-w-md mt-1 leading-relaxed">
              "{name}, your financial profile changed significantly over the last 60 days."
            </p>
          </div>

          {/* Pulse Signal */}
          <div className="flex items-center gap-2 bg-[#0F1A2E] border border-border-custom px-3 py-1.5 rounded-full select-none shrink-0 mt-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-dt opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-dt"></span>
            </span>
            <span className="text-[9px] font-bold text-text-white font-mono tracking-wider">LIVE FEED</span>
          </div>
        </div>

        {/* 2x2 Evidence Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 shrink-0">
          {signals.map((sig, idx) => (
            <div
              key={idx}
              className={`border-l-4 rounded-r-2xl border-y border-r border-border-custom p-4 space-y-1.5 ${sig.color}`}
            >
              <span className="text-[10px] text-text-gray font-bold uppercase tracking-wider block">
                {sig.title}
              </span>
              <div className="text-sm font-bold text-text-white font-mono">{sig.metric}</div>
              <p className="text-[10px] text-text-gray font-normal leading-relaxed italic">
                "{sig.desc}"
              </p>
            </div>
          ))}
        </div>

        {/* Confidence Score Gauge */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 space-y-2">
          <div className="flex justify-between items-center text-[10px] font-bold tracking-wider text-text-gray">
            <span>{scoreTitle}</span>
            <span className="text-cyan-dt font-mono text-[11px] font-extrabold">
              {Math.round(confidence * 100)}% (Confidence: {confidence.toFixed(2)} / 1.00)
            </span>
          </div>
          <div className="w-full bg-[#1E3A5F] h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-dt transition-all duration-1000 ease-out"
              style={{ width: barWidth }}
            />
          </div>
          <span className="text-[9px] text-text-dim font-medium block">
            High confidence — all 4 signal indicators aligned
          </span>
        </div>

        {/* Proposal and Buttons */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 space-y-4 text-center sm:text-left select-none">
          <p className="text-sm font-semibold italic text-text-white leading-relaxed">
            "{proposalText} Shall I build you a plan?"
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
            <button
              onClick={() => router.push("/recommendation")}
              className="bg-cyan-dt hover:bg-cyan-dt/85 text-background text-xs font-bold py-3 px-6 rounded-xl transition-colors cursor-pointer w-full sm:w-auto text-center shadow-md flex items-center justify-center gap-1"
            >
              <span>{buttonText}</span>
            </button>
            <button
              onClick={() => router.push("/home")}
              className="text-text-gray hover:text-text-white text-xs font-semibold py-2 cursor-pointer transition-colors"
            >
              Not now · Remind me in 30 days
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
