"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";

export default function RecommendationPage() {
  const router = useRouter();
  const { user } = useApp();

  const isAnanya = user?.id === "user_ananya";

  // Plan Details
  const goalTitle = isAnanya ? "Buy SUV Car" : "Buy 2BHK Flat in Pune";
  const targetAmount = isAnanya ? "₹12,00,000" : "₹60,00,000";
  const timeline = isAnanya ? "24 months" : "36 months";

  const steps = isAnanya
    ? [
        { label: "Step 1", title: "SBI Auto Loan Pre-Approval", val: "→ 8.75% p.a." },
        { label: "Step 2", title: "Open SBI Recurring Deposit (RD)", val: "→ ₹10,000/month" },
        { label: "Step 3", title: "Enroll in SBI Motor Insurance", val: "→ Comprehensive cover" },
        { label: "Step 4", title: "Enroll in PMSBY Accident Insurance", val: "→ ₹20/year" }
      ]
    : [
        { label: "Step 1", title: "Apply for PMAY Subsidy", val: "→ Saves ₹2.67L" },
        { label: "Step 2", title: "Open SBI Home Loan Pre-Approval", val: "→ 8.5% p.a." },
        { label: "Step 3", title: "Increase MODS Contribution", val: "→ ₹15,000/month" },
        { label: "Step 4", title: "Enroll in PMJJBY Insurance", val: "→ ₹436/year" }
      ];

  const outcomes = isAnanya
    ? [
        { label: "Monthly Commitment", val: "₹22,000 EMI + ₹10,000 RD" },
        { label: "Emergency Buffer Preserved", val: "6.1 months expenses" },
        { label: "Estimated Delivery Date", val: "December 2027" }
      ]
    : [
        { label: "Monthly Commitment", val: "₹28,500" },
        { label: "Interest Saved via PMAY", val: "₹2,67,280" },
        { label: "Estimated Possession Date", val: "March 2029" }
      ];

  const riskLabel = isAnanya ? "Moderate" : "Low";
  const riskBar = isAnanya ? "██████░░░░" : "████░░░░░░";
  const riskColor = isAnanya ? "text-cyan-dt" : "text-green-dt";

  return (
    <div className="h-full flex flex-col bg-[#0B1221] select-none font-sans p-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-y-auto max-w-2xl mx-auto w-full pr-2 space-y-6 justify-center">
        
        {/* Header Block */}
        <div className="shrink-0 space-y-1">
          <span className="text-[12px] text-cyan-dt font-semibold tracking-widest uppercase block">
            Recommended Action Plan
          </span>
          <h2 className="text-xl font-bold text-text-white">
            Your {isAnanya ? "Auto Purchase" : "Home Ownership"} Plan
          </h2>
          <div className="text-[11px] text-text-gray space-x-2">
            <span>Goal: <span className="font-semibold text-text-white">{goalTitle}</span></span>
            <span>•</span>
            <span>Target: <span className="font-semibold text-text-white">{targetAmount}</span></span>
            <span>•</span>
            <span>Timeline: <span className="font-semibold text-text-white">{timeline}</span></span>
          </div>
        </div>

        {/* Steps List */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 space-y-4">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase block">
            Recommended Steps
          </span>
          
          <div className="space-y-3 select-none">
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs border-b border-border-blue/30 pb-2 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <span className="bg-sbi-blue text-text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded">
                    {step.label}
                  </span>
                  <span className="text-text-white font-medium">{step.title}</span>
                </div>
                <span className="font-mono text-cyan-dt font-bold text-[11px]">{step.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Outcomes List */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 space-y-4">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase block">
            Projected Outcomes
          </span>

          <div className="space-y-3">
            {outcomes.map((o, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs border-b border-border-blue/30 pb-2 last:border-0 last:pb-0">
                <span className="text-text-gray font-medium">{o.label}</span>
                <span className="text-text-white font-semibold font-mono">{o.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Assessment and Action Buttons */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 space-y-4 select-none">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase block">
                Risk Assessment
              </span>
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] font-mono tracking-wider ${riskColor}`}>{riskBar}</span>
                <span className={`text-xs font-bold ${riskColor}`}>{riskLabel}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => router.push("/approve")}
                className="bg-cyan-dt hover:bg-cyan-dt/85 text-background text-xs font-bold py-2.5 px-5 rounded-xl transition-colors cursor-pointer shadow-md"
              >
                Review and approve →
              </button>
              <button
                onClick={() => router.push("/simulate")}
                className="bg-background hover:bg-[#12223c] border border-border-custom text-text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
              >
                Back to Simulator
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
