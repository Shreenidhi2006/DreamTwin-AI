"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Bot, Sparkles, Send, Calendar, CheckCircle2, History, XCircle, 
  HelpCircle, ChevronRight, Lock, Eye, Check, RefreshCw, ArrowRight
} from "lucide-react";
import { User, FinancialTwin, Goal, Transaction, Recommendation, ApprovalLog } from "@/lib/seed";
import WhatIfSimulator from "./WhatIfSimulator";
import ExplainabilityDrawer from "./ExplainabilityDrawer";

interface DashboardProps {
  data: {
    user: User;
    twin: FinancialTwin;
    goals: Goal[];
    transactions: Transaction[];
    recommendations: Recommendation[];
    approvals: ApprovalLog[];
  };
  onRefresh: () => void;
  onSimulateExpense: (description: string, amount: number, category: string) => Promise<void>;
}

export default function Dashboard({ data, onRefresh, onSimulateExpense }: DashboardProps) {
  const { user, twin, goals, transactions, recommendations, approvals } = data;

  const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [chatResponse, setChatResponse] = useState<string | null>(null);
  const [chatLoading, setChatLoading] = useState(false);

  // Screen 1: Staggered Observation state
  const [visibleObservations, setVisibleObservations] = useState<number>(0);
  
  // Screen 3: Count-up animation state
  const [scoreCount, setScoreCount] = useState<number>(0);
  const scoreRef = useRef<HTMLDivElement>(null);
  const hasAnimatedScore = useRef<boolean>(false);

  // What-If Simulator visibility toggle (scroll trigger or direct button)
  const [showSimulator, setShowSimulator] = useState(true);

  // Format currency
  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const netSavings = twin.averageIncome - twin.averageExpenses;
  const targetHomeGoal = goals.find(g => g.category === "home");
  const activeOpportunity = recommendations.find(r => r.type === "home_loan" && r.status === "pending");

  // Onboard animation staggers
  useEffect(() => {
    const timer1 = setTimeout(() => setVisibleObservations(1), 200);
    const timer2 = setTimeout(() => setVisibleObservations(2), 400);
    const timer3 = setTimeout(() => setVisibleObservations(3), 600);
    const timer4 = setTimeout(() => setVisibleObservations(4), 800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [data]);

  // Score count-up logic on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (!scoreRef.current || hasAnimatedScore.current) return;
      
      const rect = scoreRef.current.getBoundingClientRect();
      const inViewport = rect.top < window.innerHeight && rect.bottom >= 0;
      
      if (inViewport) {
        hasAnimatedScore.current = true;
        let count = 0;
        const target = twin.financialHealthScore;
        const speed = 15; // lower value = faster
        const interval = setInterval(() => {
          count++;
          if (count >= target) {
            setScoreCount(target);
            clearInterval(interval);
          } else {
            setScoreCount(count);
          }
        }, speed);
      }
    };

    window.addEventListener("scroll", handleScroll);
    // Trigger initial check
    handleScroll();
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, [twin.financialHealthScore]);

  // Navigation smoothly scroll to target screen ID
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleOpenDrawer = (rec: Recommendation) => {
    setSelectedRec(rec);
    setDrawerOpen(true);
  };

  const handleAction = async (recId: string, action: "approved" | "rejected" | "modified", modifiedParams?: Record<string, any>) => {
    try {
      const response = await fetch("/api/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recommendationId: recId,
          action,
          modifiedParameters: modifiedParams,
          userId: user.id
        })
      });
      const res = await response.json();
      if (res.success) {
        onRefresh();
      } else {
        alert("Action failed: " + res.error);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to submit approval.");
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuery.trim()) return;

    setChatLoading(true);
    setChatResponse(null);

    const q = chatQuery.toLowerCase();
    let responseText = "";

    if (q.includes("health") || q.includes("how am i doing") || q.includes("summary")) {
      responseText = `Hello Rajesh. Your financial twin is in a healthy configuration with an overall Financial Health Score of **${twin.financialHealthScore}/100**. Your average monthly income is stable at ${formatINR(twin.averageIncome)}, and you maintain a healthy savings rate of **${twin.savingsRate}%** (${formatINR(netSavings)} surplus). Your liquid reserve is **${formatINR(user.savingsBalance)}**, which covers **${twin.emergencyFundMonths} months** of living expenses. This exceeds our recommendation of 3-6 months. I recommend optimizing this surplus via structured investments, as leaving it in a savings account loses purchasing power to inflation.`;
    } else if (q.includes("goal") || q.includes("house") || q.includes("pune")) {
      if (targetHomeGoal) {
        const downPayment = targetHomeGoal.targetAmount * 0.20;
        const totalSaved = targetHomeGoal.currentAmount + user.savingsBalance;
        const isReady = totalSaved >= downPayment;
        responseText = `For your goal: **"${targetHomeGoal.title}"** (Budget: ${formatINR(targetHomeGoal.targetAmount)}), a 20% down payment is ${formatINR(downPayment)}. You have allocated ${formatINR(targetHomeGoal.currentAmount)} to this goal, and your savings account holds ${formatINR(user.savingsBalance)}. Combined, you have ${formatINR(totalSaved)}, which ${isReady ? "makes you fully ready for down payment!" : `leaves a gap of ${formatINR(downPayment - totalSaved)}.`} Since you meet our criteria (DTI: ${twin.debtToIncome}%, stable salary, and credit score: ${user.creditScore}), I have triggered an SBI Home Loan pre-approval opportunity in your dashboard.`;
      } else {
        responseText = "You do not have any home goals set. Select 'Reset Seed Persona State' in the Demo Panel to set up the default Pune Flat goal.";
      }
    } else if (q.includes("prepay") || q.includes("car") || q.includes("invest") || q.includes("loan")) {
      responseText = `You have an active car loan EMI of ${formatINR(15000)} which contributes to your ${twin.debtToIncome}% debt-to-income ratio. Since your car loan is likely priced around 8.5% - 9.0%, and a equity SIP in SBI Bluechip Fund can historically yield ~12% - 14% p.a. over 10+ years, investing your ₹${netSavings.toLocaleString()} surplus into a mutual fund SIP yields a higher net spread than prepaying the low-interest car loan. However, if your car loan rate is high or you prefer peace of mind, paying off the loan will instantly boost your monthly cash flow surplus by ${formatINR(15000)}.`;
    } else {
      const pendingRecNames = recommendations.filter(r => r.status === "pending").map(r => r.title);
      const recSummary = pendingRecNames.length > 0
        ? `I have identified **${pendingRecNames.length} key financial opportunities** for you: ${pendingRecNames.join(", ")}. Please review them on the dashboard.`
        : `All clear! Your financial twin is well optimized. Continue monitoring your cash flows.`;

      responseText = `Hello Rajesh. Your financial twin is currently in a **${twin.financialHealthScore >= 80 ? "very strong" : "stable"}** state. Your monthly surplus stands at **${formatINR(netSavings)}** (Savings Rate: **${twin.savingsRate}%**), and you have **${twin.emergencyFundMonths} months** of expenses funded in liquid savings. ${recSummary} You can run scenarios in the What-If Simulator below to see how adjusting your monthly SIPs, home loan prepayments, or income shocks impacts your 10-year wealth projections.`;
    }

    setTimeout(() => {
      setChatResponse(responseText);
      setChatLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      
      {/* HEADER — Always visible */}
      <header className="border-b border-border bg-[#0B2C5E]/90 sticky top-0 backdrop-blur-md z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-cyan flex items-center justify-center font-bold text-background text-sm">
              DT
            </div>
            <div>
              <div className="font-bold text-sm text-white tracking-tight flex items-center gap-1.5">
                DreamTwin <span className="text-[10px] text-slate-300 font-normal">Powered by SBI YONO</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="bg-[#0f3c7e] border border-blue-900/60 text-cyan rounded-full px-3 py-1 font-semibold flex items-center gap-1.5">
              Twin Health: {twin.financialHealthScore} <span className="text-cyan animate-pulse">●</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-100 hidden sm:inline">{user.name}</span>
              <div className="w-8 h-8 rounded-full bg-cyan/20 border border-cyan/40 flex items-center justify-center text-xs font-bold text-cyan uppercase">
                RK
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* DASHBOARD VIEWS CONTAINER */}
      <div className="flex-1">
        
        {/* SCREEN 1 — THE GREETING (above the fold, 100vh) */}
        <section className="min-h-[calc(100vh-65px)] bg-background flex flex-col justify-between px-6 py-12 md:p-24 relative overflow-hidden">
          {/* Subtle Ambient DT Monogram in Top-Right */}
          <div className="absolute top-12 right-12 md:top-24 md:right-24 z-10 flex items-center justify-center">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-cyan/20 pulse-ring" />
              <div className="w-12 h-12 rounded-full border border-cyan/40 bg-[#0B2C5E] flex items-center justify-center text-cyan font-bold text-sm tracking-widest shadow-[0_0_10px_rgba(0,180,216,0.15)]">
                DT
              </div>
            </div>
          </div>

          {/* Top Badge */}
          <div className="text-xs font-bold text-cyan tracking-widest uppercase mb-4">
            SBI YONO · DreamTwin AI
          </div>

          {/* Main Greeting Content */}
          <div className="max-w-3xl space-y-8 flex-1 flex flex-col justify-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-white tracking-tight leading-tight">
              Good morning, Rajesh. 👋
              <br />
              <span className="text-slate-300 font-normal">
                Your Digital Financial Twin has been learning from your financial journey.
              </span>
            </h1>

            {/* Staggered Observation Lines */}
            <div className="space-y-3 pt-6 min-h-[140px] text-base md:text-lg text-slate-200">
              {visibleObservations >= 1 && (
                <div className="transition-opacity duration-300 flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
                  <span>Your salary of {formatINR(150000)} was credited. Twin updated.</span>
                </div>
              )}
              {visibleObservations >= 2 && (
                <div className="transition-opacity duration-300 flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
                  <span>Your savings rate improved to <strong className="text-cyan font-semibold">{twin.savingsRate}%</strong> this month.</span>
                </div>
              )}
              {visibleObservations >= 3 && (
                <div className="transition-opacity duration-300 flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
                  <span>Home readiness score moved from <span className="text-slate-400">0.79</span> to <strong className="text-cyan font-semibold">{(twin.financialHealthScore / 100).toFixed(2)}</strong>.</span>
                </div>
              )}
              {visibleObservations >= 4 && (
                <div className="transition-opacity duration-300 flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
                  <span>
                    {activeOpportunity ? "One new opportunity detected — ready when you are." : "Your protection portfolio is successfully synced."}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="space-y-6 pt-6">
            <button
              onClick={() => scrollTo("screen-2")}
              className="bg-cyan hover:bg-cyan/90 text-background px-8 py-4 rounded-lg font-bold text-sm tracking-wide transition-all duration-200 flex items-center gap-2 shadow-lg cursor-pointer"
            >
              Show me what DreamTwin found <ArrowRight className="w-4 h-4" />
            </button>

            {/* Secondary navigation links */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400 font-medium">
              <button onClick={() => scrollTo("screen-4")} className="hover:text-cyan transition-colors cursor-pointer">Continue my home goal</button>
              <span>·</span>
              <button onClick={() => scrollTo("what-if-sim")} className="hover:text-cyan transition-colors cursor-pointer">Run a simulation</button>
              <span>·</span>
              <button onClick={() => scrollTo("chat-coach")} className="hover:text-cyan transition-colors cursor-pointer">Ask DreamTwin</button>
            </div>
          </div>
        </section>

        {/* SCREEN 2 — TODAY'S AI INSIGHTS */}
        <section id="screen-2" className="bg-[#0A254F] py-20 px-6 border-t border-border/10">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-xs font-bold tracking-widest text-cyan uppercase">Today's AI Insights</div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1 */}
              <div className="bg-card text-[#0B2C5E] p-6 rounded-xl border border-border flex flex-col justify-between min-h-[180px] shadow-md transition-transform hover:-translate-y-1 duration-300">
                <p className="text-sm font-semibold leading-relaxed">
                  "You're saving more than 82% of customers with similar income profiles."
                </p>
                <div className="border-t border-slate-100 pt-4 flex flex-col gap-1">
                  <div className="w-8 h-1 bg-cyan rounded" />
                  <span className="text-[10px] text-slate-500 font-medium">Based on last 3 months</span>
                </div>
              </div>

              {/* Card 2 */}
              <div 
                onClick={() => scrollTo("screen-4")}
                className="bg-card text-[#0B2C5E] p-6 rounded-xl border border-border flex flex-col justify-between min-h-[180px] shadow-md transition-transform hover:-translate-y-1 duration-300 cursor-pointer group"
              >
                <p className="text-sm font-semibold leading-relaxed">
                  "Your home goal moved forward this month. At current pace: 47 months to completion. DreamTwin sees a faster path."
                </p>
                <span className="text-[10px] text-cyan font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Tap to explore →
                </span>
              </div>

              {/* Card 3 */}
              <div 
                onClick={() => scrollTo("screen-5")}
                className="bg-card text-[#0B2C5E] p-6 rounded-xl border border-border flex flex-col justify-between min-h-[180px] shadow-md transition-transform hover:-translate-y-1 duration-300 cursor-pointer group"
              >
                <p className="text-sm font-semibold leading-relaxed">
                  "Something changed in your financial profile. DreamTwin detected a readiness signal."
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-amber font-bold">See opportunity →</span>
                  <div className="w-2 h-2 rounded-full bg-amber animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SCREEN 3 — MEET YOUR DIGITAL FINANCIAL TWIN */}
        <section id="screen-3" className="bg-background py-20 px-6 border-t border-border/10">
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Left: Twin Identity */}
            <div className="lg:col-span-5 bg-card text-[#0B2C5E] p-8 rounded-xl border border-border shadow-lg text-center flex flex-col items-center justify-center relative">
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-6">Twin Identity</span>
              
              {/* Circular gauge count up */}
              <div className="relative w-36 h-36 flex items-center justify-center mb-6" ref={scoreRef}>
                {/* SVG circular track */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="72" cy="72" r="64" stroke="#F1F5F9" strokeWidth="8" fill="transparent" />
                  <circle 
                    cx="72" cy="72" r="64" stroke="#00B4D8" strokeWidth="8" fill="transparent" 
                    strokeDasharray={402}
                    strokeDashoffset={402 - (402 * scoreCount) / 100}
                    className="transition-all duration-100 ease-out"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-4xl font-extrabold text-[#0B2C5E] tracking-tighter">{scoreCount}</span>
                  <div className="text-[9px] font-bold text-cyan tracking-widest uppercase">Excellent</div>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-[#0B2C5E]">"Your financial twin is in prime standing."</p>
                <span className="text-[10px] text-slate-400 block">Last synced: Today, 6:41 PM</span>
              </div>
            </div>

            {/* Right: Behavioral Profile */}
            <div className="lg:col-span-7 space-y-6">
              <div className="text-xs font-bold tracking-widest text-cyan uppercase">Twin Behavioral Profile</div>
              
              <div className="space-y-4 bg-[#0A254F] p-6 rounded-xl border border-border/10">
                {/* Bar 1 */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Financial Confidence</span>
                    <span className="text-cyan">High</span>
                  </div>
                  <div className="flex text-cyan/25 font-mono text-sm leading-none tracking-tighter">
                    <span className="text-cyan font-bold">████████</span>░░
                  </div>
                </div>

                {/* Bar 2 */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Risk Behaviour</span>
                    <span className="text-cyan">Moderate</span>
                  </div>
                  <div className="flex text-cyan/25 font-mono text-sm leading-none tracking-tighter">
                    <span className="text-cyan font-bold">██████</span>░░░░
                  </div>
                </div>

                {/* Bar 3 */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Goal Consistency</span>
                    <span className="text-cyan">Very High</span>
                  </div>
                  <div className="flex text-cyan/25 font-mono text-sm leading-none tracking-tighter">
                    <span className="text-cyan font-bold">█████████</span>░
                  </div>
                </div>

                {/* Bar 4 */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Savings Discipline</span>
                    <span className="text-cyan">Strong</span>
                  </div>
                  <div className="flex text-cyan/25 font-mono text-sm leading-none tracking-tighter">
                    <span className="text-cyan font-bold">████████</span>░░
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed italic bg-[#0A254F] p-4 rounded-xl border border-border/10">
                "Based on 24 months of financial history, your twin shows the profile of a disciplined, goal-oriented saver with low risk exposure and strong readiness for a major financial commitment."
              </p>
            </div>

          </div>
        </section>

        {/* SCREEN 4 — GOAL JOURNEY */}
        <section id="screen-4" className="bg-[#0A254F] py-20 px-6 border-t border-border/10">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-xs font-bold tracking-widest text-cyan uppercase">Goal Journey</div>
            
            <div className="bg-card text-[#0B2C5E] p-8 rounded-xl border border-border shadow-lg space-y-8">
              {/* Header */}
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Target Objective</span>
                <h4 className="text-lg font-bold text-[#0B2C5E]">Buy 2BHK Flat in Pune — {formatINR(6000000)}</h4>
              </div>

              {/* Vertical Timeline */}
              <div className="relative pl-6 border-l border-dashed border-slate-200 space-y-8 ml-3 py-2">
                {/* Node 1 */}
                <div className="relative">
                  <div className="absolute -left-[30px] top-1.5 w-3 h-3 rounded-full bg-slate-400" />
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-600">Goal set</span>
                    <span className="text-slate-500 font-normal">March 2026</span>
                  </div>
                </div>

                {/* Node 2 - You are here */}
                <div className="relative">
                  <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-cyan border-2 border-white shadow-[0_0_8px_rgba(0,180,216,0.3)]" />
                  <div className="flex justify-between text-xs font-bold text-[#0B2C5E]">
                    <span className="flex items-center gap-2">
                      ₹9,00,000 saved (15% complete)
                      <span className="bg-cyan/15 text-cyan text-[9px] font-bold px-2 py-0.5 rounded-full">YOU ARE HERE</span>
                    </span>
                    <span className="text-[#0B2C5E]">July 2026</span>
                  </div>
                  <div className="text-[10px] text-cyan font-bold mt-1">DreamTwin is tracking this</div>
                </div>

                {/* Node 3 */}
                <div className="relative opacity-60">
                  <div className="absolute -left-[30px] top-1.5 w-3 h-3 rounded-full bg-slate-300 border-2 border-white" />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>PMAY application eligible</span>
                    <span>Oct 2026 (projected)</span>
                  </div>
                </div>

                {/* Node 4 */}
                <div className="relative opacity-60">
                  <div className="absolute -left-[30px] top-1.5 w-3 h-3 rounded-full bg-slate-300 border-2 border-white" />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Home loan pre-approval</span>
                    <span>Jan 2027 (projected)</span>
                  </div>
                </div>

                {/* Node 5 */}
                <div className="relative opacity-60">
                  <div className="absolute -left-[30px] top-1.5 w-3 h-3 rounded-full bg-slate-300 border-2 border-white" />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Target reached</span>
                    <span>Feb 2029 (projected)</span>
                  </div>
                </div>
              </div>

              {/* Action Link */}
              <div className="border-t border-slate-100 pt-6 flex justify-between items-center text-xs font-semibold">
                <span className="text-slate-600">Want to reach this 8 months earlier?</span>
                <button 
                  onClick={() => scrollTo("what-if-sim")}
                  className="text-cyan hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Run a What-If simulation →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SCREEN 5 — THE OPPORTUNITY (agentic moment) */}
        <section id="screen-5" className="bg-background py-20 px-6 border-t border-border/10">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-xs font-bold tracking-widest text-cyan uppercase">Active Opportunity</div>

            {/* Elevated inline card with amber left border */}
            <div className="bg-card text-[#0B2C5E] p-8 rounded-xl border-l-4 border-l-amber border border-border shadow-xl space-y-6">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Agent Alert</span>
                <h4 className="text-lg font-bold text-[#0B2C5E]">DreamTwin detected something.</h4>
                <p className="text-base text-slate-600 leading-relaxed font-light">
                  "Rajesh, your financial profile changed significantly over the last 60 days."
                </p>
              </div>

              {/* Twin observations check list */}
              <div className="space-y-3 py-2 text-xs font-semibold text-[#0B2C5E]">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold text-sm">✓</span>
                  <span>Salary grew 22.8% over 2 consecutive months</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold text-sm">✓</span>
                  <span>EMI burden is only {twin.debtToIncome}% of income (well below 35% threshold)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold text-sm">✓</span>
                  <span>Credit score: {user.creditScore} — Prime Borrowing Grade</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold text-sm">✓</span>
                  <span>Consistent savings for 18+ months</span>
                </div>
              </div>

              {/* Confidence score thin bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>CONFIDENCE SCORE</span>
                  <span className="text-cyan">0.85 / 1.0</span>
                </div>
                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                  <div className="bg-cyan h-full rounded-full" style={{ width: "85%" }} />
                </div>
              </div>

              <div className="pt-2">
                <p className="text-sm font-semibold italic text-[#0B2C5E]">
                  "You may now be ready to own a home instead of renting."
                </p>
              </div>

              {/* Buttons */}
              {activeOpportunity ? (
                <div className="pt-4 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => handleOpenDrawer(activeOpportunity)}
                    className="bg-cyan hover:bg-cyan/90 text-background px-6 py-3 rounded-lg font-bold text-xs tracking-wide cursor-pointer shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    Build my home plan <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleAction(activeOpportunity.id, "rejected")}
                    className="text-slate-400 hover:text-slate-600 text-xs font-semibold py-3 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    Not now — remind me later
                  </button>
                </div>
              ) : (
                <div className="pt-4 flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                  <Check className="w-4 h-4" /> Decision logged. YONO Home Loan pipeline initiated.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* INLINE SIMULATOR INTERACTIVE CANVAS */}
        <section id="what-if-sim" className="bg-[#0A254F] py-20 px-6 border-t border-border/10">
          <div className="max-w-5xl mx-auto space-y-6">
            <div>
              <div className="text-xs font-bold tracking-widest text-cyan uppercase">Interactive Canvas</div>
              <h2 className="text-xl font-bold text-white mt-2">What-If Simulation Panel</h2>
              <p className="text-xs text-slate-400 mt-1">Simulate changes directly on Rajesh's twin cash flows to optimize the timeline.</p>
            </div>
            <WhatIfSimulator twin={twin} savingsBalance={user.savingsBalance} />
          </div>
        </section>

        {/* SCREEN 6 — FINANCIAL SNAPSHOT (numbers, last) */}
        <section id="screen-6" className="bg-background py-20 px-6 border-t border-border/10">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-xs font-bold tracking-widest text-cyan uppercase">Financial Snapshot</div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1 */}
              <div className="bg-card text-[#0B2C5E] p-6 rounded-xl border border-border shadow-md">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Income</span>
                <div className="text-2xl font-bold tracking-tight text-[#0B2C5E] mt-1">{formatINR(twin.averageIncome)}</div>
                <div className="text-[10px] text-slate-400 mt-2 font-medium">"Salaried credit arrives on the 1st"</div>
              </div>

              {/* Card 2 */}
              <div className="bg-card text-[#0B2C5E] p-6 rounded-xl border border-border shadow-md">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Expenses</span>
                <div className="text-2xl font-bold tracking-tight text-[#0B2C5E] mt-1">{formatINR(twin.averageExpenses)}</div>
                <div className="text-[10px] text-slate-400 mt-2 font-medium">"Rent, EMI and utilities included"</div>
              </div>

              {/* Card 3 */}
              <div className="bg-card text-[#0B2C5E] p-6 rounded-xl border border-border shadow-md">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Savings Rate</span>
                <div className="text-2xl font-bold tracking-tight text-[#0B2C5E] mt-1">{twin.savingsRate}%</div>
                <div className="text-[10px] text-cyan font-bold mt-2 font-medium">"You save more than 82% of similar customers"</div>
              </div>

              {/* Card 4 */}
              <div className="bg-card text-[#0B2C5E] p-6 rounded-xl border border-border shadow-md">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Emergency Buffer</span>
                <div className="text-2xl font-bold tracking-tight text-[#0B2C5E] mt-1">{twin.emergencyFundMonths} months</div>
                <div className="text-[10px] text-slate-400 mt-2 font-medium">"Comfortable. 6 months is the recommended minimum"</div>
              </div>

              {/* Card 5 */}
              <div className="bg-card text-[#0B2C5E] p-6 rounded-xl border border-border shadow-md">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Debt-to-Income</span>
                <div className="text-2xl font-bold tracking-tight text-[#0B2C5E] mt-1">{twin.debtToIncome}%</div>
                <div className="text-[10px] text-slate-400 mt-2 font-medium">"Well below the 35% safe lending threshold"</div>
              </div>

              {/* Card 6 */}
              <div className="bg-card text-[#0B2C5E] p-6 rounded-xl border border-border shadow-md">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Credit Score</span>
                <div className="text-2xl font-bold tracking-tight text-[#0B2C5E] mt-1">{user.creditScore}</div>
                <div className="text-[10px] text-cyan font-bold mt-2 font-medium">"You qualify for SBI's best home loan rates"</div>
              </div>
            </div>
          </div>
        </section>

        {/* CHAT ASSISTANT SECTION */}
        <section id="chat-coach" className="bg-[#0A254F] py-20 px-6 border-t border-border/10">
          <div className="max-w-xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <div className="text-xs font-bold tracking-widest text-cyan uppercase">DreamTwin Advisor</div>
              <h3 className="text-xl font-bold text-white">Ask your financial twin a question</h3>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border shadow-lg text-[#0B2C5E] space-y-4">
              <div className="min-h-[120px] max-h-[220px] overflow-y-auto pr-1 text-xs leading-relaxed space-y-3">
                <div className="bg-slate-50 p-3 rounded border border-slate-200 text-slate-500 font-medium">
                  Hi Rajesh, I am your YONO DreamTwin Coach. Ask me about your health score, home loan down payment, or prepaying car loans.
                </div>
                {chatResponse && (
                  <div className="bg-cyan/10 p-3 rounded border border-cyan/20 text-[#0B2C5E] font-semibold">
                    {chatResponse}
                  </div>
                )}
                {chatLoading && (
                  <div className="flex items-center gap-2 text-slate-400 pl-1">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Fetching twin state...
                  </div>
                )}
              </div>

              <form onSubmit={handleChatSubmit} className="pt-4 border-t border-slate-100 flex gap-2">
                <input
                  type="text"
                  value={chatQuery}
                  onChange={(e) => setChatQuery(e.target.value)}
                  placeholder="E.g., How is my overall financial health?"
                  className="flex-1 bg-slate-50 border border-slate-200 focus:border-cyan rounded-lg p-3 text-xs outline-none text-[#0B2C5E] focus:ring-1 focus:ring-cyan"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatQuery.trim()}
                  className="bg-cyan hover:bg-cyan/95 text-background px-4 rounded-lg cursor-pointer disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </section>

      </div>

      {/* PERSISTENT DEMO MODE BANNER */}
      <footer className="bg-slate-950 border-t border-border/10 py-3 text-center fixed bottom-0 left-0 right-0 z-50 text-[10px] text-slate-400 tracking-wide select-none">
        Demo Mode · Persona: Rajesh Kumar · Viewing pre-seeded 24-month dataset · Opportunity trigger: HOME_READINESS active
      </footer>

      {/* Compliance Drawer Side Panel */}
      <ExplainabilityDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        recommendation={selectedRec}
        onAction={handleAction}
      />
    </div>
  );
}
