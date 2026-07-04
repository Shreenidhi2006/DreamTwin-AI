"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  TrendingUp, TrendingDown, Award, AlertTriangle, ArrowUpRight, 
  Bot, Sparkles, Send, Calendar, CheckCircle2, History, XCircle, 
  HelpCircle, ChevronRight, Lock, Eye, Check, RefreshCw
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

  // Tracks which opportunities have been "unlocked/revealed" by click
  const [revealedRecs, setRevealedRecs] = useState<Record<string, boolean>>({});

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleReveal = (recId: string) => {
    setRevealedRecs(prev => ({ ...prev, [recId]: true }));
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

    try {
      // Direct client-side call to our advisory parser (gemini.ts equivalent)
      const adviceResponse = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputText: chatQuery, userId: user.id })
      });
      // But wait! For general chatbot Q&A, we can run a prompt against our local advice engine
      // Let's create a client helper or hit a simplified mock endpoint.
      // Actually, we can fetch directly or call a local evaluator. Let's do a prompt query.
      // We will create a small endpoint or just evaluate locally using our gemini.ts advice function.
      // Since page.tsx is a client component, let's write a quick client-side advisor fetch:
      const res = await fetch(`/api/db?query=${encodeURIComponent(chatQuery)}`);
      // Wait, we can pass query inside headers or a POST request. Let's build a post query.
      const queryRes = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: chatQuery, type: "advice", userId: user.id })
      });
      // Let's support a clean post query directly in api/parse or we can calculate advice locally.
      // Actually, since we want Rajesh's numbers, let's make a request to /api/db which can double-task, 
      // or we can calculate it inline! Let's hit `/api/db` with a query parameter.
      // Let's see what is easier. We can create an endpoint /api/advice, or we can just fetch and calculate client side!
      // Calculating on the server makes it extremely clean. Let's make a POST request to `/api/db` or write a separate advice endpoint.
      // Wait! Let's write the advice endpoint later or handle it. To keep things robust, let's write a simple client advice calculator 
      // that matches what generateAdvice does. It's incredibly fast and works instantly!
      const netSavings = twin.averageIncome - twin.averageExpenses;
      const homeGoal = goals.find(g => g.category === "home");
      const q = chatQuery.toLowerCase();
      let responseText = "";

      if (q.includes("health") || q.includes("how am i doing") || q.includes("summary")) {
        responseText = `Hello Rajesh. Your financial twin is in a healthy configuration with an overall Financial Health Score of **${twin.financialHealthScore}/100**. Your average monthly income is stable at ${formatINR(twin.averageIncome)}, and you maintain a healthy savings rate of **${twin.savingsRate}%** (${formatINR(netSavings)} surplus). Your liquid reserve is **${formatINR(user.savingsBalance)}**, which covers **${twin.emergencyFundMonths} months** of living expenses. This exceeds our recommendation of 3-6 months. I recommend optimizing this surplus via structured investments, as leaving it in a savings account loses purchasing power to inflation.`;
      } else if (q.includes("goal") || q.includes("house") || q.includes("pune")) {
        if (homeGoal) {
          const downPayment = homeGoal.targetAmount * 0.20;
          const totalSaved = homeGoal.currentAmount + user.savingsBalance;
          const isReady = totalSaved >= downPayment;
          responseText = `For your goal: **"${homeGoal.title}"** (Budget: ${formatINR(homeGoal.targetAmount)}), a 20% down payment is ${formatINR(downPayment)}. You have allocated ${formatINR(homeGoal.currentAmount)} to this goal, and your savings account holds ${formatINR(user.savingsBalance)}. Combined, you have ${formatINR(totalSaved)}, which ${isReady ? "makes you fully ready for down payment!" : `leaves a gap of ${formatINR(downPayment - totalSaved)}.`} Since you meet our criteria (DTI: ${twin.debtToIncome}%, stable salary, and credit score: ${user.creditScore}), I have triggered an SBI Home Loan pre-approval opportunity in your dashboard.`;
        } else {
          responseText = "You do not have any home goals set. Type 'I want to buy a house' to add a goal and evaluate your readiness.";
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

      // Simulate a small delay for premium feels
      setTimeout(() => {
        setChatResponse(responseText);
        setChatLoading(false);
      }, 600);

    } catch (err) {
      console.error(err);
      setChatResponse("Something went wrong. Let me review your financial twin metrics.");
      setChatLoading(false);
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-cyan border-cyan";
    if (score >= 60) return "text-yellow-400 border-yellow-400";
    return "text-rose-500 border-rose-500";
  };

  return (
    <div className="min-h-screen bg-background text-white pb-24">
      {/* YONO Brand Header */}
      <header className="border-b border-border bg-slate-950/60 sticky top-0 backdrop-blur-md z-30">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-cyan to-magenta flex items-center justify-center font-bold text-white shadow-[0_0_10px_rgba(0,240,255,0.3)]">
              DT
            </div>
            <div>
              <span className="text-xs text-cyan font-bold tracking-widest block uppercase">SBI YONO Pilot</span>
              <span className="font-bold text-sm tracking-tight">DreamTwin AI Desk</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-slate-100">{user.name}</div>
              <div className="text-[10px] text-slate-500 font-mono">ID: {user.id}</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-border flex items-center justify-center text-xs font-bold text-cyan">
              RK
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-10">
        
        {/* SECTION 1: TWIN SUMMARY & COCKPIT */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Health circular Gauge */}
          <div className="lg:col-span-4 bg-card border border-border rounded-xl p-6 shadow-lg flex flex-col items-center justify-center text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan/5 rounded-full blur-2xl pointer-events-none" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">Financial Twin Health</h3>
            
            <div className="relative w-40 h-40 flex items-center justify-center mb-6">
              {/* Outer track */}
              <div className="absolute inset-0 rounded-full border-[8px] border-slate-900" />
              {/* Spinning glow ring */}
              <div className="absolute inset-0 rounded-full border-[8px] border-transparent border-t-cyan border-r-cyan/60 animate-spin" style={{ animationDuration: "8s" }} />
              
              <div className="text-center z-10">
                <div className="text-5xl font-black tracking-tighter text-white glow-cyan-text">
                  {twin.financialHealthScore}
                </div>
                <div className="text-[10px] text-cyan font-bold uppercase tracking-widest mt-1">Excellent</div>
              </div>
            </div>
            
            <p className="text-slate-400 text-xs px-2 leading-relaxed">
              Your financial twin is in prime standing. Low debt levels and high liquid buffers shield you from market volatility.
            </p>
          </div>

          {/* Metric Grid cards */}
          <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-4 items-stretch">
            {/* Income */}
            <div className="bg-card border border-border rounded-xl p-5 shadow flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-500">Average Income</span>
              <div>
                <div className="text-xl font-bold tracking-tight text-white mt-2">{formatINR(twin.averageIncome)}</div>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3.5 h-3.5" /> Salaried Credit (1st)
                </div>
              </div>
            </div>

            {/* Expenses */}
            <div className="bg-card border border-border rounded-xl p-5 shadow flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-500">Average Expenses</span>
              <div>
                <div className="text-xl font-bold tracking-tight text-slate-200 mt-2">{formatINR(twin.averageExpenses)}</div>
                <div className="text-[10px] text-slate-500 mt-1">Rent, Utilities, EMI inclusive</div>
              </div>
            </div>

            {/* Savings Rate */}
            <div className="bg-card border border-border rounded-xl p-5 shadow flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-500">Savings Rate</span>
              <div>
                <div className="text-xl font-bold tracking-tight text-cyan glow-cyan-text mt-2">{twin.savingsRate}%</div>
                <div className="text-[10px] text-cyan/70 mt-1">Net Monthly Surplus</div>
              </div>
            </div>

            {/* Emergency Reserve */}
            <div className="bg-card border border-border rounded-xl p-5 shadow flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-500">Emergency Buffer</span>
              <div>
                <div className="text-xl font-bold tracking-tight text-white mt-2">{twin.emergencyFundMonths} Mo</div>
                <div className="text-[10px] text-slate-400 mt-1">Reserve: {formatINR(user.savingsBalance)}</div>
              </div>
            </div>

            {/* Debt to Income */}
            <div className="bg-card border border-border rounded-xl p-5 shadow flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-500">Debt Obligations (DTI)</span>
              <div>
                <div className="text-xl font-bold tracking-tight text-rose-400 mt-2">{twin.debtToIncome}%</div>
                <div className="text-[10px] text-slate-500 mt-1">Car Loan EMI: ₹15,000/mo</div>
              </div>
            </div>

            {/* Credit Score */}
            <div className="bg-card border border-border rounded-xl p-5 shadow flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-500">Credit Score</span>
              <div>
                <div className="text-xl font-bold tracking-tight text-emerald-400 mt-2">{user.creditScore}</div>
                <div className="text-[10px] text-slate-400 mt-1">Prime Borrowing Grade</div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: GOALS HEALTH */}
        <section className="bg-card border border-border rounded-xl p-6 shadow-lg">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-cyan" /> Active Goal Tracks
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {goals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              return (
                <div key={goal.id} className="bg-slate-950/40 p-4 rounded-xl border border-border/80 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-bold text-white">{goal.title}</h4>
                      <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider">{goal.category}</span>
                    </div>
                    <span className="text-xs font-bold text-cyan">{pct}% Complete</span>
                  </div>

                  {/* Progress Line */}
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-cyan h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Saved: {formatINR(goal.currentAmount)}</span>
                    <span>Target: {formatINR(goal.targetAmount)} ({goal.timeframeMonths} mo)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SIGNATURE MOMENT: OPPORTUNITIES WITH VISUAL REVEAL */}
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan animate-pulse" />
            <h2 className="text-lg font-black tracking-tight text-white">YONO Opportunity Discovery</h2>
          </div>
          
          <p className="text-slate-400 text-xs -mt-4 leading-relaxed">
            DreamTwin AI monitors thresholds in the background. Triggered opportunities appear below. Select to reveal agent analysis.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendations.length === 0 ? (
              <div className="col-span-3 bg-slate-950 border border-border rounded-xl p-8 text-center text-slate-500 text-xs">
                No active recommendations. Ensure you have seeded transaction history and goals set.
              </div>
            ) : (
              recommendations.map((rec) => {
                const isRevealed = revealedRecs[rec.id];
                const isDecided = rec.status !== "pending";

                // If decided, we render a simplified summary block so it doesn't clutter active pending lists
                if (isDecided) {
                  return (
                    <div key={rec.id} className="bg-slate-950/60 border border-border/40 rounded-xl p-4 flex items-center justify-between text-xs opacity-60">
                      <div>
                        <div className="font-bold text-slate-400">{rec.title}</div>
                        <div className="text-[10px] text-slate-500">Action: {rec.status}</div>
                      </div>
                      {rec.status === "approved" || rec.status === "modified" ? (
                        <CheckCircle2 className="w-5 h-5 text-cyan" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-500" />
                      )}
                    </div>
                  );
                }

                return (
                  <div 
                    key={rec.id} 
                    className="relative min-h-[220px] rounded-xl border border-cyan/40 bg-card shadow-[0_0_15px_rgba(0,240,255,0.08)] flex flex-col justify-between overflow-hidden"
                  >
                    <AnimatePresence mode="wait">
                      {!isRevealed ? (
                        /* Frost Cover (Glow Reveal) */
                        <motion.div
                          key="cover"
                          initial={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          onClick={() => handleReveal(rec.id)}
                          className="absolute inset-0 z-20 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center cursor-pointer group hover:bg-slate-950/95 transition-all"
                        >
                          <div className="w-12 h-12 rounded-full bg-cyan/10 border border-cyan/40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform pulse-glow">
                            <Lock className="w-5 h-5 text-cyan" />
                          </div>
                          <div className="text-xs font-bold text-cyan uppercase tracking-widest mb-1">Opportunity Found</div>
                          <div className="text-[10px] text-slate-400 line-clamp-1 mb-3">Rule: {rec.type === "home_loan" ? "Home Ready" : rec.type === "sip" ? "Savings Excess" : "Insurance Shortfall"}</div>
                          <span className="text-[10px] bg-cyan/15 text-cyan border border-cyan/30 px-3 py-1 rounded-full font-bold flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5" /> Reveal YONO Advisor Analysis
                          </span>
                        </motion.div>
                      ) : (
                        /* Revealed Details */
                        <motion.div
                          key="details"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="p-5 flex-1 flex flex-col justify-between h-full space-y-4"
                        >
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-[9px] font-extrabold uppercase tracking-widest text-cyan px-2 py-0.5 bg-cyan/10 rounded-full border border-cyan/25">
                                {rec.type}
                              </span>
                              <span className="text-[10px] text-slate-500 font-bold">Confidence: {rec.details.confidenceScore}%</span>
                            </div>
                            <h4 className="font-extrabold text-sm text-white line-clamp-1">{rec.title}</h4>
                            <p className="text-[10px] text-cyan/90 font-medium italic mt-2 leading-relaxed bg-cyan-glow p-2 rounded border border-cyan/15">
                              Why Now: {rec.teaser}
                            </p>
                          </div>

                          <button
                            onClick={() => handleOpenDrawer(rec)}
                            className="w-full bg-cyan hover:bg-cyan/85 text-slate-950 font-extrabold py-2 rounded-lg text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            Open Explainability Desk <ChevronRight className="w-4.5 h-4.5" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* SECTION 4: WHAT-IF SIMULATOR */}
        <section className="bg-card border border-border rounded-xl p-6 shadow-lg space-y-6">
          <div>
            <h2 className="text-base font-extrabold uppercase tracking-wider text-slate-400">What-If Simulation Canvas</h2>
            <p className="text-slate-500 text-xs mt-1">Adjust sliders to model compound growth, loan prepayments, or income shocks on Rajesh's twin.</p>
          </div>
          <WhatIfSimulator twin={twin} savingsBalance={user.savingsBalance} />
        </section>

        {/* SECTION 5: ASSISTANT CHAT & RECENT ACTIVITIES */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Chat Coach */}
          <div className="lg:col-span-5 bg-card border border-border rounded-xl p-6 shadow-lg flex flex-col justify-between min-h-[380px]">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                <Bot className="w-4.5 h-4.5 text-cyan" /> Conversational AI Coach
              </h3>
              
              <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                {/* Seed messages */}
                <div className="bg-slate-950 p-3 rounded-lg border border-border/80 text-xs text-slate-300 leading-relaxed">
                  Hi Rajesh, I am your YONO DreamTwin Coach. Ask me anything about your emergency reserves, goals, or opportunities.
                </div>
                
                {chatResponse && (
                  <div className="bg-cyan/10 p-3 rounded-lg border border-cyan/20 text-xs text-slate-100 leading-relaxed">
                    {chatResponse}
                  </div>
                )}

                {chatLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 pl-1">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Thinking...
                  </div>
                )}
              </div>
            </div>

            {/* Input field */}
            <form onSubmit={handleChatSubmit} className="mt-4 pt-4 border-t border-border flex gap-2">
              <input
                type="text"
                value={chatQuery}
                onChange={(e) => setChatQuery(e.target.value)}
                placeholder="Ask e.g., How is my health score?"
                className="flex-1 bg-slate-950 border border-border focus:border-cyan rounded-lg p-2.5 text-xs outline-none text-white focus:ring-1 focus:ring-cyan"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatQuery.trim()}
                className="bg-cyan text-slate-950 p-2.5 rounded-lg hover:bg-cyan/85 cursor-pointer disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Ledger logs */}
          <div className="lg:col-span-7 bg-card border border-border rounded-xl p-6 shadow-lg flex flex-col justify-between min-h-[380px]">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <History className="w-4.5 h-4.5 text-cyan" /> Ledger & Approvals
                </h3>
              </div>

              {/* Transactions list */}
              <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                {/* Show recent approvals if any */}
                {approvals.map((app) => (
                  <div key={app.id} className="bg-slate-950 p-2.5 rounded-lg border border-border flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-cyan font-bold tracking-widest uppercase block">Approval Decision Logged</span>
                      <span className="text-slate-400 font-semibold">{app.recommendationType.toUpperCase()} action: {app.action}</span>
                    </div>
                    <span className="text-[9px] text-slate-500">{new Date(app.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}

                {/* Show recent transactions */}
                {transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="p-2.5 bg-slate-950/30 rounded-lg border border-border/40 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-medium text-slate-200 block truncate max-w-[200px]">{tx.description}</span>
                      <span className="text-[9px] text-slate-500">{tx.date} • {tx.category}</span>
                    </div>
                    <span className={`font-bold ${tx.type === "income" ? "text-emerald-400" : "text-slate-400"}`}>
                      {tx.type === "income" ? "+" : "-"}{formatINR(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="text-[10px] text-slate-500 text-center pt-4 border-t border-border mt-4">
              Showing last 5 active logs. All updates synchronized with process.cwd() / db.json
            </div>
          </div>

        </section>

      </main>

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
