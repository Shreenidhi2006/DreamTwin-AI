"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Sliders, HelpCircle, Check, HelpCircle as HelpIcon } from "lucide-react";

export default function SimulatePage() {
  const router = useRouter();
  const { user, goals, twin } = useApp();
  const [activeTab, setActiveTab] = useState<"car" | "sip" | "custom">("car");

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const isAnanya = user?.id === "user_ananya";
  const goalTitle = isAnanya ? "Buy SUV Car" : "Buy 2BHK Pune";

  // Rajesh Cards Data
  const rajeshCarCards = [
    {
      title: "Cash Purchase",
      rows: [
        { label: "Immediate Outflow", val: "₹8,00,000" },
        { label: "Goal Delay", val: "14 months delay" },
        { label: "Emergency Buffer", val: "1.8 months (Critical)" },
        { label: "Savings Rate", val: "43.3% (Stable)" }
      ],
      risk: { label: "High", bar: "████████░░", color: "text-amber-dt" },
      recommended: false
    },
    {
      title: "SBI Auto Loan",
      rows: [
        { label: "Immediate Outflow", val: "₹1,50,000" },
        { label: "Goal Delay", val: "6 months delay" },
        { label: "Emergency Buffer", val: "6.2 months (Healthy)" },
        { label: "Debt-to-Income", val: "20% (Acceptable)" }
      ],
      risk: { label: "Moderate", bar: "██████░░░░", color: "text-cyan-dt" },
      recommended: false
    },
    {
      title: "SBI MODS Savings",
      rows: [
        { label: "Immediate Outflow", val: "₹0" },
        { label: "Goal Delay", val: "0 months delay" },
        { label: "Emergency Buffer", val: "7.29 months (Prime)" },
        { label: "Interest Earned", val: "7.1% p.a. guaranteed" }
      ],
      risk: { label: "Low", bar: "████░░░░░░", color: "text-green-dt" },
      recommended: true
    }
  ];

  const rajeshSipCards = [
    {
      title: "Maintain Current SIP",
      rows: [
        { label: "Monthly SIP", val: "₹5,000" },
        { label: "10-Year Value", val: "₹11.6 Lakhs" },
        { label: "Home Downpayment", val: "On track (36 months)" },
        { label: "Living Outflow", val: "₹85,000 (Comfortable)" }
      ],
      risk: { label: "Low", bar: "████░░░░░░", color: "text-green-dt" },
      recommended: false
    },
    {
      title: "Increase SIP by ₹10,000",
      rows: [
        { label: "Monthly SIP", val: "₹15,000" },
        { label: "10-Year Value", val: "₹34.8 Lakhs" },
        { label: "Home Downpayment", val: "Delayed by 4 months" },
        { label: "Living Outflow", val: "₹95,000 (Medium)" }
      ],
      risk: { label: "Low", bar: "████░░░░░░", color: "text-green-dt" },
      recommended: true
    },
    {
      title: "Aggressive SIP (+₹25k)",
      rows: [
        { label: "Monthly SIP", val: "₹30,000" },
        { label: "10-Year Value", val: "₹69.6 Lakhs" },
        { label: "Home Downpayment", val: "Delayed by 12 months" },
        { label: "Living Outflow", val: "₹1,10,000 (Strained)" }
      ],
      risk: { label: "Moderate", bar: "██████░░░░", color: "text-cyan-dt" },
      recommended: false
    }
  ];

  // Ananya Cards Data
  const ananyaCarCards = [
    {
      title: "Outright Purchase",
      rows: [
        { label: "Immediate Outflow", val: "₹12,00,000" },
        { label: "Emergency Buffer", val: "0.0 months (Depleted)" },
        { label: "Liquidity Risk", val: "Extremely High" },
        { label: "Goal Delay", val: "18 months" }
      ],
      risk: { label: "Critical", bar: "██████████", color: "text-red-500" },
      recommended: false
    },
    {
      title: "SBI Auto Loan (20% DP)",
      rows: [
        { label: "Immediate Outflow", val: "₹2,40,000" },
        { label: "Emergency Buffer", val: "6.1 months (Safe)" },
        { label: "Debt-to-Income", val: "27% (Acceptable)" },
        { label: "Interest Rate", val: "8.75% p.a." }
      ],
      risk: { label: "Moderate", bar: "██████░░░░", color: "text-cyan-dt" },
      recommended: true
    },
    {
      title: "Private Finance",
      rows: [
        { label: "Immediate Outflow", val: "₹1,00,000" },
        { label: "Emergency Buffer", val: "6.8 months" },
        { label: "Debt-to-Income", val: "32% (High)" },
        { label: "Interest Rate", val: "14% p.a. (Exorbitant)" }
      ],
      risk: { label: "High", bar: "████████░░", color: "text-amber-dt" },
      recommended: false
    }
  ];

  // Pick data based on persona and tab
  const getCards = () => {
    if (isAnanya) {
      // Ananya
      if (activeTab === "sip") {
        return rajeshSipCards.map(c => ({ ...c, recommended: c.title.includes("Current") }));
      }
      return ananyaCarCards;
    } else {
      // Rajesh
      if (activeTab === "sip") return rajeshSipCards;
      return rajeshCarCards;
    }
  };

  const cards = getCards();
  const recommendedCard = cards.find((c) => c.recommended);

  // Conclusion Text
  const conclusionText = isAnanya
    ? "Based on your Twin's financial profile, the SBI Auto Loan gives you the best outcome, preserving your emergency buffer while achieving your car purchase."
    : "Based on your Twin's financial profile, saving via SBI MODS gives you the best outcome without affecting your home goal.";

  return (
    <div className="h-full flex flex-col bg-[#0B1221] select-none font-sans p-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-y-auto max-w-3xl mx-auto w-full pr-2 space-y-5">
        
        {/* Top Header */}
        <div className="shrink-0 space-y-1">
          <h2 className="text-xl font-bold text-text-white">What-If Simulator</h2>
          <p className="text-xs text-text-gray">See consequences before you commit.</p>
          <div className="inline-block bg-cyan-dt/10 text-cyan-dt border border-cyan-dt/20 text-[9px] font-bold px-2 py-0.5 rounded uppercase mt-1">
            Simulating for: {goalTitle}
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex gap-2 p-1 bg-card-bg border border-border-custom rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab("car")}
            className={`flex-1 text-center py-2 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === "car" ? "bg-sbi-blue text-text-white" : "text-text-gray hover:text-text-white"
            }`}
          >
            {isAnanya ? "🚗 Buy Car Scenario" : "🚗 Car Purchase ₹8L"}
          </button>
          <button
            onClick={() => setActiveTab("sip")}
            className={`flex-1 text-center py-2 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === "sip" ? "bg-sbi-blue text-text-white" : "text-text-gray hover:text-text-white"
            }`}
          >
            📈 Increase SIP
          </button>
          <button
            onClick={() => setActiveTab("custom")}
            className={`flex-1 text-center py-2 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === "custom" ? "bg-sbi-blue text-text-white" : "text-text-gray hover:text-text-white"
            }`}
          >
            ⚙️ Custom Scenario
          </button>
        </div>

        {/* Scenario Cards (Grid of 3) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
          {cards.map((card, cIdx) => (
            <div
              key={cIdx}
              className={`bg-card-bg border rounded-2xl p-5 flex flex-col justify-between relative select-none ${
                card.recommended ? "border-green-dt shadow-[0_0_15px_rgba(16,185,129,0.08)]" : "border-border-custom"
              }`}
            >
              {/* Recommended Badge */}
              {card.recommended && (
                <span className="absolute top-3 right-3 bg-green-dt/15 text-green-dt border border-green-dt/25 text-[8px] font-extrabold px-1.5 py-0.5 rounded tracking-wide uppercase">
                  Twin Recommends
                </span>
              )}

              {/* Title */}
              <div className="mb-4">
                <span className="text-[10px] text-text-gray font-bold uppercase tracking-wider block">Option {cIdx + 1}</span>
                <h3 className="text-sm font-bold text-text-white truncate pr-20">{card.title}</h3>
              </div>

              {/* Data Rows */}
              <div className="space-y-3 flex-1 mb-5">
                {card.rows.map((row, rIdx) => (
                  <div key={rIdx} className="flex justify-between items-center text-[10px] border-b border-border-blue/30 pb-1.5">
                    <span className="text-text-gray font-medium">{row.label}</span>
                    <span className="font-semibold text-text-white font-mono">{row.val}</span>
                  </div>
                ))}
              </div>

              {/* Risk Level Marker */}
              <div className="space-y-1 shrink-0 pt-2 border-t border-border-blue/30">
                <div className="flex justify-between text-[9px] font-bold">
                  <span className="text-text-gray">RISK LEVEL</span>
                  <span className={card.risk.color}>{card.risk.label}</span>
                </div>
                <div className={`font-mono text-[10px] tracking-tight leading-none ${card.risk.color}`}>
                  {card.risk.bar}
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Conclusion Box */}
        <div className="bg-[#0F1A2E] border border-border-custom rounded-2xl p-5 shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1.5 flex-1">
            <span className="text-[9px] text-cyan-dt font-bold tracking-wider uppercase block">Twin's Conclusion</span>
            <p className="text-xs text-text-gray leading-relaxed max-w-xl">
              {conclusionText} <span className="text-text-white font-medium">Want to activate this plan?</span>
            </p>
          </div>

          <div className="flex gap-2.5 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => router.push("/recommendation")}
              className="bg-cyan-dt hover:bg-cyan-dt/85 text-background text-[11px] font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer flex-1 sm:flex-initial text-center shadow-md"
            >
              Activate {isAnanya ? "SBI Auto Loan" : "SBI MODS"} plan →
            </button>
            <button
              onClick={() => router.push("/home")}
              className="bg-card-bg hover:bg-[#12223c] border border-border-custom text-text-white text-[11px] font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer flex-1 sm:flex-initial text-center"
            >
              Go back
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
