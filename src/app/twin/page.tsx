"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";

export default function TwinPage() {
  const { user, twin } = useApp();
  const [animate, setAnimate] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [healthCount, setHealthCount] = useState(0);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const isAnanya = user?.id === "user_ananya";
  const name = user?.name?.split(" ")[0] || "Rajesh";
  const healthScore = twin?.financialHealthScore || (isAnanya ? 78 : 88);

  // Animate progress bars and score count-up on load
  useEffect(() => {
    // 1. Progress bars trigger
    const timer = setTimeout(() => setAnimate(true), 100);

    // 2. Count-up animation for health score
    let start = 0;
    const duration = 700; // ms
    const stepTime = Math.max(1, Math.floor(duration / healthScore));
    const counter = setInterval(() => {
      start += 1;
      if (start >= healthScore) {
        setHealthCount(healthScore);
        clearInterval(counter);
      } else {
        setHealthCount(start);
      }
    }, stepTime);

    return () => {
      clearTimeout(timer);
      clearInterval(counter);
    };
  }, [healthScore]);

  // Dynamic Trait values
  const traits = isAnanya
    ? [
        { label: "Financial Confidence", value: 70, desc: "Building momentum with regular investments" },
        { label: "Risk Profile", value: 50, desc: "Moderate-Conservative — focused on capital protection" },
        { label: "Goal Consistency", value: 85, desc: "Very high — regular contributions to car goal" },
        { label: "Savings Discipline", value: 75, desc: "Strong savings rate, building credit history" }
      ]
    : [
        { label: "Financial Confidence", value: 80, desc: "Consistent, disciplined financial decisions" },
        { label: "Risk Profile", value: 60, desc: "Moderate — balancing growth with safety" },
        { label: "Goal Consistency", value: 90, desc: "Very high — on track for 18 consecutive months" },
        { label: "Savings Discipline", value: 80, desc: "Saving more than 82% of similar profiles" }
      ];

  // Dynamic memory entries
  const memoryItems = isAnanya
    ? [
        "Goal created: Buy SUV Car — March 2026",
        "Moderate-Conservative risk preference noted",
        "Milestone: Crossed ₹3L savings — June 2026",
        "Auto-debit setup verified for monthly SIP savings"
      ]
    : [
        "Goal created: Buy 2BHK Pune — March 2026",
        "Conservative risk preference noted",
        "Car loan recommendation rejected — May 2026 (not repeated)",
        "Savings milestone: crossed ₹5L — April 2026"
      ];

  // Raw snapshot variables
  const income = twin?.averageIncome || (isAnanya ? 80000 : 150000);
  const expenses = twin?.averageExpenses || (isAnanya ? 45000 : 85000);
  const savingsRate = twin?.savingsRate || (isAnanya ? 43.8 : 43.3);
  const emergencyMonths = twin?.emergencyFundMonths || (isAnanya ? 7.78 : 7.29);
  const dti = twin?.debtToIncome || 0;
  const creditScore = user?.creditScore || (isAnanya ? 680 : 780);

  return (
    <div className="h-full flex flex-col bg-[#0B1221] select-none font-sans p-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-y-auto max-w-2xl mx-auto w-full pr-2 space-y-6">
        
        {/* Section A: Twin Identity */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 flex flex-col items-center text-center shrink-0">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase mb-4">
            Twin Health Score
          </span>

          <div className="relative w-32 h-32 flex items-center justify-center mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#1E3A5F"
                strokeWidth="2.5"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#00B4D8"
                strokeWidth="2.5"
                strokeDasharray={`${healthScore}, 100`}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute text-center flex flex-col items-center">
              <span className="text-3xl font-extrabold text-text-white leading-none">{healthCount}</span>
              <span className="text-[8px] text-green-dt font-bold tracking-widest mt-1 block">
                {healthScore >= 80 ? "EXCELLENT" : "GOOD"}
              </span>
            </div>
          </div>

          <h2 className="text-sm font-semibold text-text-white mb-1">
            Your financial twin is in {healthScore >= 80 ? "prime" : "stable"} standing.
          </h2>
          <p className="text-[11px] text-text-gray max-w-sm leading-relaxed mb-3">
            {healthScore >= 80
              ? "Low debt and strong savings make you ready for a significant financial move."
              : "Disciplined savings rate is offsetting a developing credit score."}
          </p>
          <span className="text-[9px] text-text-dim font-mono">
            Last synced: Today, 6:41 PM · 24 months of history
          </span>
        </div>

        {/* Section B: Twin Behavioral Profile */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shrink-0 space-y-4">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase block">
            Behavioral Profile
          </span>

          <div className="space-y-4">
            {traits.map((t, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-medium text-text-white">
                  <span>{t.label}</span>
                  <span className="font-mono font-bold text-cyan-dt">{t.value}%</span>
                </div>
                {/* Progress bar container */}
                <div className="w-full bg-[#1E3A5F] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-dt transition-all duration-700 ease-out"
                    style={{ width: `${animate ? t.value : 0}%` }}
                  />
                </div>
                {/* Dynamic label fades in */}
                <p className={`text-[10px] text-text-gray transition-opacity duration-500 delay-500 ${animate ? "opacity-100" : "opacity-0"}`}>
                  "{t.desc}"
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section C: Financial Memory Panel */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shrink-0 space-y-4">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase block">
            What your Twin remembers
          </span>

          <div className="space-y-3">
            {memoryItems.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-[11px] text-text-gray">
                <span className="text-cyan-dt mt-1 text-[8px]">●</span>
                <span className="leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section D: Collapsible Financial Snapshot */}
        <div className="bg-[#0F1A2E] border border-border-custom rounded-2xl shrink-0 overflow-hidden select-none">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between p-4 text-[11px] font-bold text-text-white hover:bg-[#12223c] transition-colors cursor-pointer"
          >
            <span>See full financial picture</span>
            <span>{expanded ? "↑" : "↓"}</span>
          </button>

          {expanded && (
            <div className="p-4 border-t border-border-custom grid grid-cols-2 gap-3 bg-background">
              
              <div className="bg-card-bg border border-border-custom rounded-xl p-3 space-y-1">
                <span className="text-[9px] text-text-gray uppercase tracking-wider font-semibold block">Average Income</span>
                <span className="text-sm font-bold text-text-white font-mono">{formatINR(income)}</span>
                <p className="text-[9px] text-text-dim leading-tight">Salaried credit arrives on the 1st</p>
              </div>

              <div className="bg-card-bg border border-border-custom rounded-xl p-3 space-y-1">
                <span className="text-[9px] text-text-gray uppercase tracking-wider font-semibold block">Average Expenses</span>
                <span className="text-sm font-bold text-text-white font-mono">{formatINR(expenses)}</span>
                <p className="text-[9px] text-text-dim leading-tight">Rent, EMI, utilities, and SIP included</p>
              </div>

              <div className="bg-card-bg border border-border-custom rounded-xl p-3 space-y-1">
                <span className="text-[9px] text-text-gray uppercase tracking-wider font-semibold block">Savings Rate</span>
                <span className="text-sm font-bold text-text-white font-mono">{savingsRate}%</span>
                <p className="text-[9px] text-text-dim leading-tight">Saving more than 82% of similar peers</p>
              </div>

              <div className="bg-card-bg border border-border-custom rounded-xl p-3 space-y-1">
                <span className="text-[9px] text-text-gray uppercase tracking-wider font-semibold block">Emergency Buffer</span>
                <span className="text-sm font-bold text-text-white font-mono">{emergencyMonths} months</span>
                <p className="text-[9px] text-text-dim leading-tight">Above the 6-month recommended buffer</p>
              </div>

              <div className="bg-card-bg border border-border-custom rounded-xl p-3 space-y-1">
                <span className="text-[9px] text-text-gray uppercase tracking-wider font-semibold block">Debt-to-Income</span>
                <span className="text-sm font-bold text-text-white font-mono">{dti}%</span>
                <p className="text-[9px] text-text-dim leading-tight">Well below the 35% safe threshold</p>
              </div>

              <div className="bg-card-bg border border-border-custom rounded-xl p-3 space-y-1">
                <span className="text-[9px] text-text-gray uppercase tracking-wider font-semibold block">Credit Score</span>
                <span className="text-sm font-bold text-text-white font-mono">{creditScore}</span>
                <p className="text-[9px] text-text-dim leading-tight">
                  {creditScore >= 750 ? "Qualifies for SBI's lowest loan rates" : "Currently rebuilding via regular SIP"}
                </p>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
