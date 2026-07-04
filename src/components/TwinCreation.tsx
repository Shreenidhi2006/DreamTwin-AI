"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Sparkles, Send, Target, ArrowRight, ShieldCheck, Database, RefreshCw, BarChart2 } from "lucide-react";
import confetti from "canvas-confetti";

interface TwinCreationProps {
  onComplete: (parsedGoal: any) => void;
}

export default function TwinCreation({ onComplete }: TwinCreationProps) {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"input" | "animating">("input");
  const [animStep, setAnimStep] = useState(0);

  const samplePrompts = [
    "I want to buy a 2BHK flat in Pune in 5 years with a budget of ₹60 Lakhs",
    "I want to accumulate ₹2 Crore for my retirement in 20 years",
    "I want to build a study fund of ₹30 Lakhs for my children's education in 8 years"
  ];

  const animationPhases = [
    { text: "Accessing YONO Secure Core...", icon: ShieldCheck, detail: "Fetching 24 months of verified salary and transaction records..." },
    { text: "Scanning Transaction Streams...", icon: Database, detail: "Analyzing rent, utilities, and existing EMI payments..." },
    { text: "Enforcing Rule Thresholds...", icon: RefreshCw, detail: "Validating credit score, debt-to-income limits, and cash reserves..." },
    { text: "Assembling Digital Financial Twin...", icon: BarChart2, detail: "Constructing behavior models and wealth projection vectors..." }
  ];

  const handlePromptSelect = (prompt: string) => {
    setInputText(prompt);
  };

  const handleStartAssembly = async () => {
    if (!inputText.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputText, userId: "user_rajesh" })
      });
      const result = await response.json();
      
      if (result.success) {
        setStep("animating");
        setLoading(false);
        runAnimationSequence(result.data.parsed);
      } else {
        alert("Goal parsing failed: " + result.error);
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      alert("Error parsing goal. Proceeding with offline fallback.");
      // Simulated offline fallback
      setStep("animating");
      setLoading(false);
      runAnimationSequence({
        title: "Buy a Home",
        targetAmount: 6000000,
        timeframeMonths: 60,
        category: "home"
      });
    }
  };

  const runAnimationSequence = (parsedData: any) => {
    let currentStep = 0;
    setAnimStep(0);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < animationPhases.length) {
        setAnimStep(currentStep);
      } else {
        clearInterval(interval);
        // Onboard complete confetti burst
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#00f0ff", "#ba1187", "#8b5cf6"]
        });

        setTimeout(() => {
          onComplete(parsedData);
        }, 1500);
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen yono-gradient flex flex-col justify-center items-center text-white px-4 relative overflow-hidden">
      {/* Background Glowing Rings */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-magenta/10 rounded-full blur-3xl" />

      <AnimatePresence mode="wait">
        {step === "input" ? (
          <motion.div
            key="input-screen"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="w-full max-w-2xl bg-card border border-border rounded-2xl p-8 shadow-2xl relative z-10"
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-cyan/15 rounded-xl flex items-center justify-center border border-cyan/35 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
                <Bot className="w-6 h-6 text-cyan" />
              </div>
              <div>
                <div className="text-xs text-cyan font-bold tracking-widest uppercase">SBI YONO Ecosystem</div>
                <h1 className="text-2xl font-bold tracking-tight">Meet Your DreamTwin AI</h1>
              </div>
            </div>

            <p className="text-slate-300 text-sm mb-8 leading-relaxed">
              DreamTwin AI models your active cash flows, debt capacity, and savings buffers. Tell your twin your primary financial goal, and it will construct your dynamic financial profile to find ready opportunities.
            </p>

            {/* Input Box */}
            <div className="relative mb-6">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="What is your financial goal? E.g., I want to buy a house in Pune in 5 years, budget 60 Lakhs..."
                className="w-full h-32 bg-slate-950/70 border border-border focus:border-cyan rounded-xl p-4 text-white placeholder-slate-500 outline-none resize-none transition-colors text-sm pr-12 focus:ring-1 focus:ring-cyan"
                disabled={loading}
              />
              <button
                onClick={handleStartAssembly}
                disabled={loading || !inputText.trim()}
                className="absolute bottom-4 right-4 bg-cyan hover:bg-cyan/80 text-background p-2.5 rounded-lg transition-all disabled:opacity-40 disabled:hover:bg-cyan flex items-center justify-center cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.4)]"
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </motion.div>
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Suggestions */}
            <div className="mb-4">
              <div className="text-xs text-slate-400 font-semibold mb-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan" /> Select a standard demo goal
              </div>
              <div className="flex flex-col gap-2">
                {samplePrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handlePromptSelect(prompt)}
                    className="w-full text-left bg-slate-900/60 hover:bg-slate-900 border border-border hover:border-slate-700 rounded-lg p-3 text-xs text-slate-300 transition-colors flex items-center justify-between group"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-cyan transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="animation-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center max-w-md w-full relative z-10 text-center"
          >
            {/* Spinning Glowing Orb of the Digital Twin */}
            <div className="relative w-48 h-48 mb-12">
              <motion.div
                className="absolute inset-0 rounded-full border border-cyan/40 border-dashed"
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="absolute inset-2 rounded-full border-2 border-magenta/40 border-dotted"
                animate={{ rotate: -360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="absolute inset-4 rounded-full bg-gradient-to-tr from-cyan/20 to-magenta/20 flex items-center justify-center border border-white/10"
                style={{ backdropFilter: "blur(8px)" }}
              >
                <div className="w-24 h-24 rounded-full bg-slate-900/90 border-2 border-cyan shadow-[0_0_30px_rgba(0,240,255,0.6)] flex items-center justify-center pulse-glow">
                  <Bot className="w-10 h-10 text-cyan" />
                </div>
              </motion.div>

              {/* Orbital nodes assembling */}
              {animStep >= 1 && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute -top-2 left-1/2 -translate-x-1/2 bg-cyan px-2.5 py-0.5 rounded-full text-[10px] font-bold text-slate-950 uppercase"
                >
                  Income
                </motion.div>
              )}
              {animStep >= 2 && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute top-1/2 -right-8 -translate-y-1/2 bg-magenta px-2.5 py-0.5 rounded-full text-[10px] font-bold text-slate-950 uppercase"
                >
                  Expenses
                </motion.div>
              )}
              {animStep >= 3 && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-violet px-2.5 py-0.5 rounded-full text-[10px] font-bold text-slate-950 uppercase"
                >
                  Reserve
                </motion.div>
              )}
            </div>

            {/* Dynamic Status Text */}
            <div className="h-28">
              <AnimatePresence mode="wait">
                <motion.div
                  key={animStep}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="flex flex-col items-center"
                >
                  {React.createElement(animationPhases[animStep].icon, {
                    className: "w-8 h-8 text-cyan mb-3 animate-pulse"
                  })}
                  <h3 className="text-xl font-bold tracking-tight text-white mb-2">
                    {animationPhases[animStep].text}
                  </h3>
                  <p className="text-slate-400 text-xs px-6 leading-relaxed">
                    {animationPhases[animStep].detail}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Simulated Progress Line */}
            <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden mb-6 border border-border">
              <motion.div
                className="bg-gradient-to-r from-cyan to-magenta h-full"
                initial={{ width: "0%" }}
                animate={{ width: `${((animStep + 1) / animationPhases.length) * 100}%` }}
                transition={{ duration: 1.2, ease: "easeInOut" }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
