"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";

export default function ProgressPage() {
  const router = useRouter();
  const { user } = useApp();

  const isAnanya = user?.id === "user_ananya";
  const [approvedList, setApprovedList] = useState<string[]>([]);
  const [healthScore, setHealthScore] = useState(isAnanya ? 78 : 71);

  // Animate the health score upward on load
  useEffect(() => {
    // 1. Retrieve approved actions from sessionStorage
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("dreamtwin_approved_actions");
      if (stored) {
        setApprovedList(JSON.parse(stored));
      }
    }

    // 2. Count-up animation for goal health score (e.g. 71 to 79 or 78 to 84)
    const startScore = isAnanya ? 78 : 71;
    const targetScore = isAnanya ? 84 : 79;
    
    let current = startScore;
    const duration = 800; // ms
    const stepTime = Math.floor(duration / (targetScore - startScore));
    
    const counter = setInterval(() => {
      current += 1;
      if (current >= targetScore) {
        setHealthScore(targetScore);
        clearInterval(counter);
      } else {
        setHealthScore(current);
      }
    }, stepTime);

    return () => clearInterval(counter);
  }, [isAnanya]);

  const targetGoalText = isAnanya ? "car goal" : "home goal";
  const startScoreStr = isAnanya ? "0.78" : "0.71";
  const targetScoreStr = isAnanya ? "0.84" : "0.79";

  return (
    <div className="h-full flex flex-col bg-[#0B1221] select-none font-sans p-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-y-auto max-w-2xl mx-auto w-full pr-2 space-y-6 justify-center">
        
        {/* Animated Check Block */}
        <div className="flex flex-col items-center text-center space-y-3 shrink-0">
          <div className="w-16 h-16 rounded-full bg-green-dt/10 border border-green-dt/40 flex items-center justify-center text-3xl text-green-dt animate-bounce">
            ✓
          </div>
          <div className="space-y-1">
            <span className="text-[10px] text-green-dt font-bold tracking-widest uppercase block">
              Plan Activated
            </span>
            <h2 className="text-xl font-bold text-text-white">
              Your DreamTwin has been updated.
            </h2>
            <p className="text-sm text-text-gray max-w-sm">
              Your {targetGoalText} just got closer.
            </p>
          </div>
        </div>

        {/* Timeline Progress Animation Mock */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 space-y-4 select-none">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase block">
            Timeline Update
          </span>

          <div className="relative border-l border-dashed border-border-blue ml-3 pl-6 space-y-4">
            <div className="relative opacity-60">
              <div className="absolute -left-[30px] top-1.5 w-3 h-3 rounded-full bg-cyan-dt border border-[#0B1221]" />
              <div className="text-xs font-bold text-text-white flex items-center justify-between">
                <span>Goal initialised</span>
                <span className="font-normal font-mono text-[9px] text-text-gray">March 2026</span>
              </div>
            </div>

            {/* Pulsing Pending Milestone */}
            <div className="relative">
              <div className="absolute -left-[32px] top-1 w-4 h-4 rounded-full bg-green-dt/35 animate-ping" />
              <div className="absolute -left-[30px] top-1.5 w-3 h-3 rounded-full bg-green-dt border border-[#0B1221]" />
              <div className="text-xs font-bold text-text-white flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  {isAnanya ? "SBI Auto Loan application pending" : "PMAY application pending"}
                  <span className="bg-amber-dt/15 text-amber-dt text-[8.5px] font-bold px-1.5 py-0.5 rounded">
                    ACTIVE
                  </span>
                </span>
                <span className="font-normal font-mono text-[9px] text-text-gray">July 2026</span>
              </div>
              <p className="text-[9px] text-text-gray mt-1 leading-relaxed">
                YONO pipeline initialized. Human check completed.
              </p>
            </div>
          </div>
        </div>

        {/* Twin Update Log Block */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 space-y-4">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase block">
            Twin Update Log
          </span>

          <div className="space-y-3 font-mono text-[10px] text-text-gray select-none">
            <div className="flex justify-between items-center border-b border-border-blue/30 pb-2">
              <span>Goal Health Score</span>
              <span className="font-semibold text-text-white flex items-center gap-1">
                {startScoreStr} → <span className="text-green-dt font-bold">{targetScoreStr}</span>
                <span className="text-green-dt font-extrabold">↑</span>
              </span>
            </div>

            <div className="flex justify-between items-center border-b border-border-blue/30 pb-2">
              <span>Readiness Score</span>
              <span className="font-semibold text-text-white">Updated in real-time</span>
            </div>

            <div className="flex justify-between items-center border-b border-border-blue/30 pb-2">
              <span>Memory Layer</span>
              <span className="font-semibold text-text-white">plan approved, archived</span>
            </div>

            <div className="flex justify-between items-center pb-0">
              <span>Next Signal Watch</span>
              <span className="font-semibold text-cyan-dt">
                {isAnanya ? "RD consistency at 3 months" : "MODS consistency at 3 months"}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 text-center select-none space-y-4">
          <p className="text-[11px] text-text-gray leading-relaxed max-w-sm mx-auto">
            "DreamTwin will automatically monitor the transactions and check in with you when your next milestone approaches."
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => router.push("/home")}
              className="bg-cyan-dt hover:bg-cyan-dt/85 text-background text-xs font-bold py-2.5 px-6 rounded-xl transition-colors cursor-pointer w-full sm:w-auto text-center shadow-md"
            >
              Back to home
            </button>
            <button
              onClick={() => router.push("/goals")}
              className="bg-[#0F1A2E] hover:bg-[#12223c] border border-border-custom text-text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-colors cursor-pointer w-full sm:w-auto text-center"
            >
              View full goal journey
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
