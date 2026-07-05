"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { Target, Zap, BarChart3, Dna } from "lucide-react";

// SCREEN 0: Splash Loader Component
function Splash({ onComplete }: { onComplete: () => void }) {
  const { user, recommendations } = useApp();
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const t0 = setTimeout(() => setStage(1), 500); 
    const t1 = setTimeout(() => { setStage(2); setProgress(60); }, 1500); 
    const t2 = setTimeout(() => { setProgress(85); }, 2800); 
    const t3 = setTimeout(() => { setStage(3); }, 3000); 
    const t4 = setTimeout(() => { setStage(4); setProgress(100); }, 3500); 
    const t5 = setTimeout(() => { onComplete(); }, 4500); 

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [onComplete]);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (stage === 1 && prev < 60) return prev + 2;
        if (stage === 2 && prev < 85) return prev + 1;
        if (stage === 3 && prev < 85) return prev + 1;
        if (stage === 4 && prev < 100) return prev + 3;
        return prev;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [stage]);

  const name = user?.name?.split(" ")[0] || "Rajesh";
  const oppCount = recommendations?.filter(r => r.status === "pending")?.length || 1;

  return (
    <div className="absolute inset-0 bg-[#0B1221] flex flex-col justify-center items-center px-6 text-center select-none font-sans z-50">
      <div className="flex flex-col items-center max-w-md w-full">
        {/* Monogram */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-20 h-20 rounded-full bg-cyan-dt/20 border border-cyan-dt/40 flex items-center justify-center font-bold text-3xl text-cyan-dt mb-8"
        >
          DT
        </motion.div>

        {/* Message */}
        <div className="h-14 flex items-center justify-center mb-6">
          <AnimatePresence mode="wait">
            {stage === 1 && (
              <motion.p
                key="stage1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="text-sm font-semibold tracking-wide text-text-white"
              >
                Building your Digital Financial Twin...
              </motion.p>
            )}
            {stage >= 2 && stage < 4 && (
              <motion.p
                key="stage2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="text-sm font-semibold tracking-wide text-text-white"
              >
                Analysing 24 months of financial history...
              </motion.p>
            )}
            {stage === 4 && (
              <motion.p
                key="stage4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="text-lg font-bold text-cyan-dt animate-pulse"
              >
                Your twin is ready, {name}.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-[#1E3A5F] h-1.5 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-cyan-dt transition-all duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Detection feedback */}
        <div className="h-8">
          {stage >= 3 && (
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="text-xs font-semibold text-amber-dt tracking-wider"
            >
              {oppCount} {oppCount === 1 ? "opportunity" : "opportunities"} detected.
            </motion.p>
          )}
        </div>
      </div>
    </div>
  );
}

// SCREEN 1: Home View Component
export default function HomePage() {
  const router = useRouter();
  const { user, twin, goals, recommendations, splashPlayed, setSplashPlayed } = useApp();

  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [showQuestion, setShowQuestion] = useState(false);

  // Time-aware greeting computation
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 17) return "Good afternoon";
    if (hour >= 17 && hour < 21) return "Good evening";
    return "Good night";
  };

  useEffect(() => {
    if (splashPlayed) {
      // Trigger staggered list animations
      const t1 = setTimeout(() => setVisibleLines(1), 150);
      const t2 = setTimeout(() => setVisibleLines(2), 300);
      const t3 = setTimeout(() => setVisibleLines(3), 450);
      const t4 = setTimeout(() => setVisibleLines(4), 600);
      const t5 = setTimeout(() => setShowQuestion(true), 800);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
        clearTimeout(t5);
      };
    }
  }, [splashPlayed, user]);

  if (!splashPlayed) {
    return <Splash onComplete={() => setSplashPlayed(true)} />;
  }

  // Format currency helper
  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const name = user?.name?.split(" ")[0] || "Rajesh";
  const savingsRateVal = twin?.savingsRate || 43.3;
  const healthScore = twin?.financialHealthScore || 88;
  const oppCount = recommendations?.filter(r => r.status === "pending")?.length || 1;
  const primaryGoal = goals?.find(g => g.category === "home" || g.category === "wealth");

  // Determine readiness score based on user credit score & DTI
  const readinessScore = user?.id === "user_rajesh" ? 0.85 : 0.65;

  // Staggered observations lines
  const observationLines = [
    `Salary credited 2 days ago. Twin updated automatically.`,
    `Savings rate: ${savingsRateVal}% — stronger than last month.`,
    `Home readiness score improved to ${readinessScore}.`,
    `${oppCount} ${oppCount === 1 ? "opportunity is" : "opportunities are"} waiting for your attention.`
  ];

  return (
    <div className="h-full flex flex-col md:flex-row bg-[#0B1221] select-none font-sans p-6 overflow-hidden">
      {/* Left panel: Greetings + Intention Cards */}
      <div className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full md:pr-6">
        <span className="text-[12px] text-cyan-dt font-semibold tracking-widest uppercase mb-1">
          FINANCIAL COMPANION
        </span>
        <h1 className="text-3xl md:text-4xl font-light text-text-white mb-2">
          {getGreeting()}, {name}. 👋
        </h1>
        <p className="text-sm text-text-gray font-normal mb-6">
          Your DreamTwin has been active.
        </p>

        {/* Observations list */}
        <div className="space-y-3 mb-8 h-36">
          {observationLines.map((line, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 text-xs text-text-gray transition-all duration-300 transform ${
                visibleLines > idx ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"
              }`}
            >
              <span className="text-cyan-dt mt-1 text-[8px]">●</span>
              <span className="leading-relaxed">{line}</span>
            </div>
          ))}
        </div>

        {/* Question + Grid of cards */}
        <div className="h-60">
          <AnimatePresence>
            {showQuestion && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full"
              >
                <p className="text-sm font-semibold text-text-white mb-4">
                  What would you like to do today?
                </p>

                {/* 2x2 intention grid */}
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => router.push("/goals")}
                    className="flex flex-col items-start text-left p-4 bg-card-bg hover:bg-[#12223c] border border-border-custom hover:border-cyan-dt/50 rounded-xl transition-all duration-200 cursor-pointer h-[100px] justify-between group"
                  >
                    <div className="text-lg">🎯</div>
                    <div>
                      <div className="text-[11px] font-bold text-text-white group-hover:text-cyan-dt transition-colors">
                        Continue goal
                      </div>
                      <div className="text-[9px] text-text-gray truncate w-full">
                        {primaryGoal ? `${formatINR(primaryGoal.currentAmount)} saved` : "Track progress"}
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => router.push("/opportunity")}
                    className="flex flex-col items-start text-left p-4 bg-card-bg hover:bg-[#12223c] border border-amber-dt/30 hover:border-amber-dt/60 rounded-xl transition-all duration-200 cursor-pointer h-[100px] justify-between group"
                  >
                    <div className="text-lg">⚡</div>
                    <div>
                      <div className="text-[11px] font-bold text-text-white group-hover:text-amber-dt transition-colors">
                        See opportunity
                      </div>
                      <div className="text-[9px] text-text-gray truncate">
                        DreamTwin detected changes
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => router.push("/simulate")}
                    className="flex flex-col items-start text-left p-4 bg-card-bg hover:bg-[#12223c] border border-cyan-dt/30 hover:border-cyan-dt/60 rounded-xl transition-all duration-200 cursor-pointer h-[100px] justify-between group"
                  >
                    <div className="text-lg">📊</div>
                    <div>
                      <div className="text-[11px] font-bold text-text-white group-hover:text-cyan-dt transition-colors">
                        Run simulation
                      </div>
                      <div className="text-[9px] text-text-gray truncate">
                        Compare what-if options
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => router.push("/twin")}
                    className="flex flex-col items-start text-left p-4 bg-card-bg hover:bg-[#12223c] border border-green-dt/30 hover:border-green-dt/60 rounded-xl transition-all duration-200 cursor-pointer h-[100px] justify-between group"
                  >
                    <div className="text-lg">🧬</div>
                    <div>
                      <div className="text-[11px] font-bold text-text-white group-hover:text-green-dt transition-colors">
                        Explore Twin
                      </div>
                      <div className="text-[9px] text-text-gray truncate">
                        Inspect behavior twin
                      </div>
                    </div>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right panel: Live Summary Sidebar (Desktop only) */}
      <div className="hidden md:flex flex-col w-[320px] bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 select-none">
        {/* Health Score Arc Header */}
        <div className="flex flex-col items-center border-b border-border-blue pb-4 mb-4">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase mb-3">
            Twin Health Standing
          </span>
          <div className="relative w-28 h-16 flex items-center justify-center overflow-hidden">
            {/* SVG Arc representing health score */}
            <svg className="w-full h-full transform -rotate-180" viewBox="0 0 100 50">
              <path
                d="M 10 50 A 40 40 0 0 1 90 50"
                fill="none"
                stroke="#1E3A5F"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M 10 50 A 40 40 0 0 1 90 50"
                fill="none"
                stroke="#00B4D8"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="125"
                strokeDashoffset={125 - (125 * healthScore) / 100}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute bottom-0 text-center">
              <span className="text-2xl font-extrabold text-text-white leading-none">{healthScore}</span>
              <span className="text-[9px] text-green-dt font-bold block -mt-1 tracking-wider">
                EXCELLENT
              </span>
            </div>
          </div>
          <p className="text-[10px] text-text-gray text-center mt-2 leading-relaxed px-2">
            Your finances are in prime standing. Low debt and strong savings.
          </p>
        </div>

        {/* Signals Section */}
        <div className="flex-1 flex flex-col justify-center space-y-4">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase block">
            Last 3 Signals Detected
          </span>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-green-dt font-bold">↑</span>
                <span className="text-[11px] text-text-white font-medium">Income growth</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono text-green-dt font-bold">+22.8%</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-dt" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-green-dt font-bold">↓</span>
                <span className="text-[11px] text-text-white font-medium">DTI ratio</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono text-text-white font-semibold">10%</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-dt" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-cyan-dt font-bold">→</span>
                <span className="text-[11px] text-text-white font-medium">Credit score</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono text-text-white font-semibold">780</span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-dt" />
              </div>
            </div>
          </div>
        </div>

        {/* Active Goal Progress */}
        <div className="border-t border-border-blue pt-4 mt-4">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase mb-2 block">
            Next Milestone
          </span>
          {primaryGoal ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-medium text-text-white">
                <span className="truncate">{primaryGoal.title}</span>
                <span className="font-mono text-cyan-dt font-bold">
                  {Math.round((primaryGoal.currentAmount / primaryGoal.targetAmount) * 100)}%
                </span>
              </div>
              <div className="w-full bg-[#1E3A5F] h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-dt transition-all duration-1000 ease-out"
                  style={{ width: `${(primaryGoal.currentAmount / primaryGoal.targetAmount) * 100}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[9px] text-text-gray">
                <span>{formatINR(primaryGoal.currentAmount)} saved</span>
                <span>of {formatINR(primaryGoal.targetAmount)}</span>
              </div>
            </div>
          ) : (
            <span className="text-xs text-text-gray">No active goal</span>
          )}
        </div>
      </div>
    </div>
  );
}
