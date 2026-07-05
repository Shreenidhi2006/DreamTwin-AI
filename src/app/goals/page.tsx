"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { HelpCircle, ChevronRight, TrendingUp } from "lucide-react";

export default function GoalsPage() {
  const router = useRouter();
  const { goals, user, twin } = useApp();
  const [activeGoalIndex, setActiveGoalIndex] = useState(0);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  if (!goals || goals.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-center">
        <span className="text-text-gray text-xs">No active goals found.</span>
      </div>
    );
  }

  const activeGoal = goals[activeGoalIndex] || goals[0];
  const pct = Math.min(100, Math.round((activeGoal.currentAmount / activeGoal.targetAmount) * 100));

  // Determine dynamic milestones based on the selected goal category
  const getTimelineMilestones = () => {
    if (activeGoal.category === "home") {
      return [
        {
          label: "Goal created",
          date: "March 2026",
          desc: "Your DreamTwin began tracking this",
          status: "completed"
        },
        {
          label: `${formatINR(activeGoal.currentAmount)} saved (${pct}%)`,
          date: "July 2026",
          desc: "YOU ARE HERE",
          status: "current"
        },
        {
          label: "PMAY application window opens",
          date: "Oct 2026",
          desc: "DreamTwin will alert you",
          status: "future"
        },
        {
          label: "Home loan pre-approval eligible",
          date: "Jan 2027",
          desc: "Based on current credit trajectory",
          status: "future"
        },
        {
          label: "Down payment complete",
          date: "Jun 2028",
          desc: "At ₹15,000/month MODS contribution",
          status: "future"
        },
        {
          label: "Target reached",
          date: "Feb 2029",
          desc: "47 months from now at current pace",
          status: "future"
        }
      ];
    } else if (activeGoal.category === "wealth") {
      // e.g. SUV Car Goal for Ananya
      return [
        {
          label: "Goal created",
          date: "March 2026",
          desc: "SUV Goal registered in YONO",
          status: "completed"
        },
        {
          label: `${formatINR(activeGoal.currentAmount)} saved (${pct}%)`,
          date: "July 2026",
          desc: "YOU ARE HERE",
          status: "current"
        },
        {
          label: "SIP accumulation milestone",
          date: "Nov 2026",
          desc: "Compounding checks on target",
          status: "future"
        },
        {
          label: "SBI Auto Loan pre-approval eligibility",
          date: "Mar 2027",
          desc: "Best interest rate concession window",
          status: "future"
        },
        {
          label: "Purchase delivery window",
          date: "Dec 2027",
          desc: "24 months from target pace",
          status: "future"
        }
      ];
    } else {
      // Default / Retirement Goal
      return [
        {
          label: "Goal created",
          date: "March 2026",
          desc: "Long term compounding initiated",
          status: "completed"
        },
        {
          label: `${formatINR(activeGoal.currentAmount)} saved (${pct}%)`,
          date: "July 2026",
          desc: "YOU ARE HERE",
          status: "current"
        },
        {
          label: "5-year compounding review",
          date: "March 2031",
          desc: "Projected value check-in point",
          status: "future"
        },
        {
          label: "10-year growth milestone",
          date: "March 2036",
          desc: "Rebalancing suggestions",
          status: "future"
        },
        {
          label: "Maturity check",
          date: "2046",
          desc: "Retirement corpus release window",
          status: "future"
        }
      ];
    }
  };

  const milestones = getTimelineMilestones();

  // Dynamic Twin observations
  const getObservation = () => {
    if (activeGoal.category === "home") {
      return {
        currentPace: "At ₹11,500/month savings, you reach this in 47 months.",
        twinPath: "DreamTwin sees a path to get there in 39 months — 8 months earlier — without financial stress.",
        question: "Want to see how?"
      };
    } else if (activeGoal.category === "wealth") {
      return {
        currentPace: "At ₹20,000/month savings, you reach this in 24 months.",
        twinPath: "DreamTwin sees a path to get there in 18 months by optimising excess savings balances.",
        question: "Want to see how?"
      };
    } else {
      return {
        currentPace: "At current monthly SIP contributions, you reach your retirement goal on target.",
        twinPath: "DreamTwin recommends checking SIP growth quarterly to offset inflation.",
        question: "Want to see how?"
      };
    }
  };

  const observation = getObservation();

  return (
    <div className="h-full flex flex-col bg-[#0B1221] select-none font-sans p-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-y-auto max-w-2xl mx-auto w-full pr-2 space-y-6">
        
        {/* Goal Selector Tab Bar */}
        <div className="flex gap-2 p-1 bg-card-bg border border-border-custom rounded-xl shrink-0">
          {goals.map((g, idx) => (
            <button
              key={g.id}
              onClick={() => setActiveGoalIndex(idx)}
              className={`flex-1 text-center py-2 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                activeGoalIndex === idx
                  ? "bg-sbi-blue text-text-white"
                  : "text-text-gray hover:text-text-white"
              }`}
            >
              {g.category === "home" ? "🏠 " : g.category === "wealth" ? "🚗 " : "🏖 "}
              {g.title.split(" ").slice(0, 3).join(" ")}
            </button>
          ))}
        </div>

        {/* Selected Goal Block */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-text-white">{activeGoal.title}</h2>
            <div className="text-[11px] text-text-gray space-x-2">
              <span>Target: <span className="font-semibold text-text-white">{formatINR(activeGoal.targetAmount)}</span></span>
              <span>•</span>
              <span>Timeframe: <span className="font-semibold text-text-white">{activeGoal.timeframeMonths} months</span></span>
            </div>
          </div>

          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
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
                strokeDasharray={`${pct}, 100`}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <span className="absolute text-[11px] font-extrabold text-text-white font-mono">{pct}%</span>
          </div>
        </div>

        {/* Vertical Journey Timeline */}
        <div className="flex-1 bg-card-bg border border-border-custom rounded-2xl p-6 relative">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase mb-5 block">
            Milestones Timeline
          </span>

          <div className="relative border-l border-dashed border-border-blue ml-3 pl-6 space-y-6">
            {milestones.map((ms, idx) => {
              const isCompleted = ms.status === "completed";
              const isCurrent = ms.status === "current";

              return (
                <div key={idx} className="relative group select-none">
                  {/* Left bullet marker */}
                  <div className="absolute -left-[31px] top-1">
                    {isCompleted ? (
                      <div className="w-3.5 h-3.5 rounded-full bg-cyan-dt flex items-center justify-center border-2 border-background" />
                    ) : isCurrent ? (
                      <div className="relative flex items-center justify-center">
                        <div className="absolute w-5 h-5 rounded-full bg-cyan-dt/30 animate-ping" />
                        <div className="w-3.5 h-3.5 rounded-full bg-cyan-dt border-2 border-[#0B1221]" />
                      </div>
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full bg-background border-2 border-border-blue" />
                    )}
                  </div>

                  {/* Text details */}
                  <div className={`space-y-0.5 ${isCurrent ? "opacity-100" : isCompleted ? "opacity-90" : "opacity-40"}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-text-white">{ms.label}</span>
                      {isCurrent && (
                        <span className="bg-amber-dt/25 text-amber-dt text-[8px] font-extrabold px-1.5 py-0.5 rounded tracking-wide">
                          {ms.desc}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-text-gray font-mono block">{ms.date}</span>
                    {!isCurrent && (
                      <p className="text-[10px] text-text-dim leading-relaxed">{ms.desc}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DreamTwin Observation Footer Card */}
        <div className="bg-[#0F1A2E] border-l-4 border-cyan-dt border-y border-r border-border-custom rounded-r-2xl p-5 shrink-0 select-none">
          <div className="flex gap-3">
            <div className="text-lg mt-0.5">🧬</div>
            <div className="space-y-3 flex-1">
              <div className="space-y-1">
                <p className="text-xs text-text-white font-medium leading-relaxed">{observation.currentPace}</p>
                <p className="text-xs text-cyan-dt font-bold leading-relaxed">{observation.twinPath}</p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <span className="text-[10px] text-text-gray font-bold uppercase">{observation.question}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => router.push("/simulate")}
                    className="bg-sbi-blue hover:bg-[#1A4F9E]/85 text-text-white text-[10px] font-bold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                  >
                    Run simulation →
                  </button>
                  <button
                    onClick={() => router.push("/opportunity")}
                    className="bg-card-bg hover:bg-[#12223c] border border-border-custom text-text-white text-[10px] font-bold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                  >
                    See opportunity →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
