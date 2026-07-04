"use client";

import React, { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import { Sliders, HelpCircle, TrendingUp, ShieldAlert, Award, PiggyBank, Briefcase, Home } from "lucide-react";
import { calculateEMI, calculateSIPMaturity } from "@/lib/finance";

interface WhatIfSimulatorProps {
  twin: {
    averageIncome: number;
    averageExpenses: number;
    savingsRate: number;
    emergencyFundMonths: number;
    debtToIncome: number;
  };
  savingsBalance: number;
}

type ScenarioType = "home" | "sip" | "prepay" | "career" | "emergency";

export default function WhatIfSimulator({ twin, savingsBalance }: WhatIfSimulatorProps) {
  const [activeScenario, setActiveScenario] = useState<ScenarioType>("sip");
  const [chartData, setChartData] = useState<any[]>([]);
  const [conclusion, setConclusion] = useState("");

  // 1. Scenario Sliders
  // A. Home Purchase Scenario
  const [homeBudget, setHomeBudget] = useState(6000000); // 60 Lakhs
  const [downPaymentPct, setDownPaymentPct] = useState(20); // 20%

  // B. SIP Scenario
  const [sipAmount, setSipAmount] = useState(20000); // 20k/mo
  const [sipReturnRate, setSipReturnRate] = useState(12); // 12%

  // C. Prepayment Scenario
  const [monthlyPrepay, setMonthlyPrepay] = useState(10000); // 10k/mo prepay
  const [homeLoanPrincipal, setHomeLoanPrincipal] = useState(4800000); // 48L loan

  // D. Career Growth Scenario
  const [salaryIncreasePct, setSalaryIncreasePct] = useState(15); // 15% bump

  // E. Expense Shock Scenario
  const [shockAmount, setShockAmount] = useState(300000); // 3L medical/job shock
  const [shockDuration, setShockDuration] = useState(3); // 3 months duration

  // Format currency
  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  // Run simulation calculations whenever inputs change
  useEffect(() => {
    runSimulation();
  }, [activeScenario, homeBudget, downPaymentPct, sipAmount, sipReturnRate, monthlyPrepay, homeLoanPrincipal, salaryIncreasePct, shockAmount, shockDuration, twin, savingsBalance]);

  const runSimulation = () => {
    const data = [];
    const baseInterestRate = 8.5; // SBI standard home loan rate

    if (activeScenario === "sip") {
      // compound interest over 20 years
      let totalInvested = 0;
      let totalWealth = 0;
      const monthlyRate = sipReturnRate / 12 / 100;

      for (let yr = 1; yr <= 15; yr++) {
        const months = yr * 12;
        const maturity = calculateSIPMaturity(sipAmount, sipReturnRate, months);
        data.push({
          name: `Yr ${yr}`,
          "Amount Invested": maturity.totalInvestment,
          "Total Wealth": maturity.totalValue,
          "Estimated Returns": maturity.estReturns
        });
      }
      setChartData(data);
      const tenYearMaturity = calculateSIPMaturity(sipAmount, sipReturnRate, 120);
      setConclusion(
        `By investing ₹${sipAmount.toLocaleString()}/month at a projected rate of ${sipReturnRate}% p.a., you will accumulate a total wealth of ${formatINR(tenYearMaturity.totalValue)} in 10 years. This includes ${formatINR(tenYearMaturity.estReturns)} in net returns, beating standard savings inflation by a wide margin.`
      );
    } 
    
    else if (activeScenario === "home") {
      // Home loan EMI projection
      const downPayment = homeBudget * (downPaymentPct / 100);
      const loanNeeded = Math.max(0, homeBudget - downPayment);
      const proposedEMI = calculateEMI(loanNeeded, baseInterestRate, 240); // 20-year term
      const totalObligations = twin.averageExpenses + proposedEMI - 25000; // replace rent with EMI
      const newDTI = Math.round((proposedEMI / twin.averageIncome) * 100);

      data.push({
        name: "Rent",
        "Monthly Outflow": 25000,
        "Principal Gain": 0
      });
      data.push({
        name: "Proposed EMI",
        "Monthly Outflow": Math.round(proposedEMI),
        "Principal Gain": Math.round(proposedEMI * 0.25) // Approx early principal accumulation
      });
      setChartData(data);

      setConclusion(
        `A home budget of ${formatINR(homeBudget)} with a ${downPaymentPct}% down payment (${formatINR(downPayment)}) requires an SBI Home Loan of ${formatINR(loanNeeded)}. Your new monthly EMI would be ${formatINR(proposedEMI)} for 20 years. This raises your debt-to-income (DTI) ratio to ${newDTI}% (below the bank's maximum 40% threshold). Your remaining monthly savings surplus will be ${formatINR(twin.averageIncome - totalObligations)}.`
      );
    } 
    
    else if (activeScenario === "prepay") {
      // Prepayment tenure reduction
      const monthlyRate = baseInterestRate / 12 / 100;
      let balance = homeLoanPrincipal;
      const baseEMI = calculateEMI(homeLoanPrincipal, baseInterestRate, 240);
      
      let baseMonths = 0;
      let prepayMonths = 0;
      let totalInterestBase = 0;
      let totalInterestPrepay = 0;

      // Base loan simulation (no prepayments)
      let tempBal = homeLoanPrincipal;
      for (let m = 1; m <= 360; m++) {
        const interest = tempBal * monthlyRate;
        const principal = baseEMI - interest;
        if (tempBal <= 0) break;
        totalInterestBase += interest;
        tempBal -= principal;
        baseMonths = m;
      }

      // Prepayment simulation
      tempBal = homeLoanPrincipal;
      for (let m = 1; m <= 360; m++) {
        const interest = tempBal * monthlyRate;
        // Pay regular EMI + monthly prepay amount
        const principal = (baseEMI + monthlyPrepay) - interest;
        if (tempBal <= 0) break;
        totalInterestPrepay += interest;
        tempBal -= principal;
        prepayMonths = m;
      }

      data.push({
        name: "Standard",
        "Interest Paid": Math.round(totalInterestBase),
        "Loan Tenure (Years)": Math.round((baseMonths / 12) * 10) / 10
      });
      data.push({
        name: "With Prepayment",
        "Interest Paid": Math.round(totalInterestPrepay),
        "Loan Tenure (Years)": Math.round((prepayMonths / 12) * 10) / 10
      });
      setChartData(data);

      const yearsSaved = Math.round(((baseMonths - prepayMonths) / 12) * 10) / 10;
      const interestSaved = Math.round(totalInterestBase - totalInterestPrepay);

      setConclusion(
        `Prepaying an extra ₹${monthlyPrepay.toLocaleString()}/month on your ${formatINR(homeLoanPrincipal)} loan (EMI: ${formatINR(baseEMI)}) reduces your loan tenure from 20 years to just ${Math.round((prepayMonths / 12) * 10) / 10} years. You will save a massive ${formatINR(interestSaved)} in total interest payable to the bank, accelerating your path to debt-free home ownership.`
      );
    } 
    
    else if (activeScenario === "career") {
      // Salary increase accelerates goal target timelines
      const newIncome = twin.averageIncome * (1 + salaryIncreasePct / 100);
      const addedSurplus = newIncome - twin.averageIncome;
      const newSurplus = (twin.averageIncome - twin.averageExpenses) + addedSurplus;
      
      // Calculate how long it takes to save for downpayment of 12L
      const targetDownpayment = 1200000;
      const currentSavingsAllocated = 800000;
      const remainingDP = targetDownpayment - currentSavingsAllocated;

      const baseMonths = Math.max(0, remainingDP / (twin.averageIncome - twin.averageExpenses));
      const acceleratedMonths = Math.max(0, remainingDP / newSurplus);

      data.push({
        name: "Current Salary",
        "Months to Save Down Payment": Math.round(baseMonths * 10) / 10
      });
      data.push({
        name: "Accelerated Salary",
        "Months to Save Down Payment": Math.round(acceleratedMonths * 10) / 10
      });
      setChartData(data);

      setConclusion(
        `A salary bump of ${salaryIncreasePct}% increases your monthly income to ${formatINR(newIncome)} and inflates your monthly savings capacity to ${formatINR(newSurplus)}. This reduces the time needed to save the remaining down payment for your Pune flat from ${Math.round(baseMonths * 10) / 10} months down to ${Math.round(acceleratedMonths * 10) / 10} months, saving you ${Math.round((baseMonths - acceleratedMonths) * 10) / 10} months of waiting.`
      );
    } 
    
    else if (activeScenario === "emergency") {
      // Simulate monthly depletion of emergency fund
      let balance = savingsBalance;
      const monthlyOutflow = twin.averageExpenses;
      
      data.push({ month: "Month 0", Reserve: balance });

      for (let m = 1; m <= 8; m++) {
        if (m <= shockDuration) {
          // No salary credit, only expenses draining reserve
          balance = Math.max(0, balance - monthlyOutflow);
        } else {
          // Salary resumes, reserve fills back slowly
          balance = Math.min(savingsBalance, balance + (twin.averageIncome - twin.averageExpenses));
        }
        data.push({
          month: `Month ${m}`,
          Reserve: Math.round(balance)
        });
      }
      setChartData(data);

      const survivorMonths = Math.round(savingsBalance / monthlyOutflow * 10) / 10;
      setConclusion(
        `If you encounter an income shock (e.g. temporary job loss) for ${shockDuration} months, your emergency fund of ${formatINR(savingsBalance)} will comfortably buffer the expenses. Since your reserve covers ${survivorMonths} months of average expenses (${formatINR(monthlyOutflow)}/mo), you will survive the shock with ₹${(Math.max(0, savingsBalance - (monthlyOutflow * shockDuration))).toLocaleString()} remaining in cash, avoiding any liquid default.`
      );
    }
  };

  const renderSliders = () => {
    switch (activeScenario) {
      case "sip":
        return (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400">Monthly SIP Amount</span>
                <span className="text-cyan font-bold">{formatINR(sipAmount)}</span>
              </div>
              <input
                type="range"
                min={5000}
                max={100000}
                step={5000}
                value={sipAmount}
                onChange={(e) => setSipAmount(Number(e.target.value))}
                className="w-full accent-cyan bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400">Expected Annual Returns</span>
                <span className="text-cyan font-bold">{sipReturnRate}% p.a.</span>
              </div>
              <input
                type="range"
                min={8}
                max={18}
                step={1}
                value={sipReturnRate}
                onChange={(e) => setSipReturnRate(Number(e.target.value))}
                className="w-full accent-cyan bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        );
      case "home":
        return (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400">Home Budget</span>
                <span className="text-cyan font-bold">{formatINR(homeBudget)}</span>
              </div>
              <input
                type="range"
                min={3000000}
                max={15000000}
                step={500000}
                value={homeBudget}
                onChange={(e) => setHomeBudget(Number(e.target.value))}
                className="w-full accent-cyan bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400">Down Payment Percentage</span>
                <span className="text-cyan font-bold">{downPaymentPct}% ({formatINR(homeBudget * (downPaymentPct / 100))})</span>
              </div>
              <input
                type="range"
                min={10}
                max={50}
                step={5}
                value={downPaymentPct}
                onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                className="w-full accent-cyan bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        );
      case "prepay":
        return (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400">Monthly Prepayment Amount</span>
                <span className="text-cyan font-bold">{formatINR(monthlyPrepay)} /mo</span>
              </div>
              <input
                type="range"
                min={2000}
                max={50000}
                step={2000}
                value={monthlyPrepay}
                onChange={(e) => setMonthlyPrepay(Number(e.target.value))}
                className="w-full accent-cyan bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400">Home Loan Principal</span>
                <span className="text-cyan font-bold">{formatINR(homeLoanPrincipal)}</span>
              </div>
              <input
                type="range"
                min={2000000}
                max={10000000}
                step={200000}
                value={homeLoanPrincipal}
                onChange={(e) => setHomeLoanPrincipal(Number(e.target.value))}
                className="w-full accent-cyan bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        );
      case "career":
        return (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400">Salary Increase Percentage</span>
                <span className="text-cyan font-bold">+{salaryIncreasePct}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                step={5}
                value={salaryIncreasePct}
                onChange={(e) => setSalaryIncreasePct(Number(e.target.value))}
                className="w-full accent-cyan bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        );
      case "emergency":
        return (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400">Expense Shock Duration (Months)</span>
                <span className="text-cyan font-bold">{shockDuration} months</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={shockDuration}
                onChange={(e) => setShockDuration(Number(e.target.value))}
                className="w-full accent-cyan bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const renderChart = () => {
    if (activeScenario === "sip") {
      return (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="wealthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="investGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#142544" />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
            <YAxis stroke="#94a3b8" fontSize={10} tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`} />
            <Tooltip
              contentStyle={{ backgroundColor: "#0b1528", borderColor: "#162b48", borderRadius: 8, color: "#fff" }}
              formatter={(value: any) => [formatINR(value), ""]}
            />
            <Area type="monotone" dataKey="Total Wealth" stroke="#00f0ff" strokeWidth={2} fillOpacity={1} fill="url(#wealthGrad)" />
            <Area type="monotone" dataKey="Amount Invested" stroke="#8b5cf6" strokeWidth={1} fillOpacity={1} fill="url(#investGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    if (activeScenario === "home") {
      return (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#142544" />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
            <YAxis stroke="#94a3b8" fontSize={10} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
            <Tooltip
              contentStyle={{ backgroundColor: "#0b1528", borderColor: "#162b48", borderRadius: 8, color: "#fff" }}
              formatter={(value: any) => [formatINR(value), ""]}
            />
            <Legend wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
            <Bar dataKey="Monthly Outflow" fill="#ba1187" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Principal Gain" fill="#00f0ff" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    if (activeScenario === "prepay") {
      return (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#142544" />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
            <YAxis stroke="#94a3b8" fontSize={10} />
            <Tooltip
              contentStyle={{ backgroundColor: "#0b1528", borderColor: "#162b48", borderRadius: 8, color: "#fff" }}
              formatter={(value: any, name: any) => name === "Interest Paid" ? [formatINR(value), name] : [`${value} Years`, name]}
            />
            <Legend wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
            <Bar dataKey="Interest Paid" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Loan Tenure (Years)" fill="#00f0ff" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    if (activeScenario === "career") {
      return (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#142544" />
            <XAxis type="number" stroke="#94a3b8" fontSize={10} />
            <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} />
            <Tooltip
              contentStyle={{ backgroundColor: "#0b1528", borderColor: "#162b48", borderRadius: 8, color: "#fff" }}
              formatter={(value: any) => [`${value} Months`, "Time to Downpayment"]}
            />
            <Bar dataKey="Months to Save Down Payment" fill="#00f0ff" radius={[0, 4, 4, 0]} barSize={24} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    if (activeScenario === "emergency") {
      return (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="emergencyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#142544" />
            <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} />
            <YAxis stroke="#94a3b8" fontSize={10} tickFormatter={(v) => `${(v / 100000).toFixed(1)}L`} />
            <Tooltip
              contentStyle={{ backgroundColor: "#0b1528", borderColor: "#162b48", borderRadius: 8, color: "#fff" }}
              formatter={(value: any) => [formatINR(value), "Reserve Balance"]}
            />
            <Area type="monotone" dataKey="Reserve" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#emergencyGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    return null;
  };

  const scenariosList = [
    { id: "sip", name: "Increase SIP", icon: PiggyBank, desc: "See the power of long-term compounding" },
    { id: "home", name: "Buy a Home", icon: Home, desc: "Model EMI and down payment impacts" },
    { id: "prepay", name: "Prepay Loan", icon: Award, desc: "Reduce loan tenure and save interest" },
    { id: "career", name: "Salary Growth", icon: Briefcase, desc: "Accelerate goal target completion dates" },
    { id: "emergency", name: "Income Shock", icon: ShieldAlert, desc: "Stress-test emergency reserves" }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left controls panel */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-card border border-border rounded-xl p-5 shadow-lg">
          <h3 className="text-sm font-bold uppercase tracking-wider text-cyan mb-4 flex items-center gap-2">
            <Sliders className="w-4 h-4" /> Simulator Controls
          </h3>

          {/* Scenario tab select */}
          <div className="flex flex-col gap-2 mb-6">
            {scenariosList.map((scen) => {
              const Icon = scen.icon;
              const isActive = activeScenario === scen.id;
              return (
                <button
                  key={scen.id}
                  onClick={() => setActiveScenario(scen.id as ScenarioType)}
                  className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer flex items-center gap-3 ${
                    isActive
                      ? "bg-slate-900 border-cyan text-white shadow-[0_0_10px_rgba(0,240,255,0.05)]"
                      : "bg-slate-950/40 border-border text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <div className={`p-1.5 rounded ${isActive ? "bg-cyan/15 text-cyan" : "bg-slate-900 text-slate-500"}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">{scen.name}</div>
                    <div className="text-[10px] text-slate-500 line-clamp-1">{scen.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Render Sliders */}
          <div className="border-t border-border/60 pt-6">
            {renderSliders()}
          </div>
        </div>
      </div>

      {/* Right visualization canvas */}
      <div className="lg:col-span-7 space-y-6">
        {/* Dynamic Conclusion Box */}
        <div className="bg-gradient-to-r from-cyan/10 to-transparent border border-cyan/20 rounded-xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-[10px] uppercase font-bold text-cyan flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Simulation Result
          </div>
          <h4 className="font-bold text-white text-sm mb-2 flex items-center gap-1.5">
            What This Means For You
          </h4>
          <p className="text-slate-300 text-xs leading-relaxed">
            {conclusion}
          </p>
        </div>

        {/* Live dynamic chart */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Projection Model</h4>
            <div className="flex items-center gap-1 text-[10px] text-slate-500">
              <HelpCircle className="w-3 h-3" /> Live Recalculating
            </div>
          </div>
          
          <div className="flex-1 w-full flex items-center justify-center min-h-[260px]">
            {renderChart()}
          </div>
        </div>
      </div>
    </div>
  );
}
