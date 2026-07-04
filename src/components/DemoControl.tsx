"use client";

import React, { useState } from "react";
import { RefreshCw, Play, ShieldAlert, Sparkles, Check, AlertCircle } from "lucide-react";

interface DemoControlProps {
  onResetComplete: () => void;
  onSimulateExpense: (description: string, amount: number, category: string) => Promise<void>;
}

export default function DemoControl({ onResetComplete, onSimulateExpense }: DemoControlProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const handleReset = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/db", { method: "POST" });
      const result = await response.json();
      if (result.success) {
        showToast("Database successfully restored to Rajesh Kumar (32yo IT Tech)!");
        onResetComplete();
      } else {
        alert("Failed to reset database: " + result.error);
      }
    } catch (error) {
      console.error(error);
      alert("Error resetting database.");
    } finally {
      setLoading(false);
    }
  };

  const handleExpenseSimulate = async () => {
    setLoading(true);
    try {
      // Simulate ₹2,00,000 Hospital Bill
      await onSimulateExpense(
        "POS - SHIELD LINE HOSPITALS / EMERGENCY BILL",
        200000,
        "miscellaneous"
      );
      showToast("Simulated ₹2,00,000 emergency medical bill. Health score and reserves updated!");
    } catch (e) {
      console.error(e);
      alert("Simulation failed.");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  return (
    <>
      {/* Floating toast notification */}
      {toast && (
        <div className="fixed bottom-6 left-6 z-[99] max-w-sm bg-slate-900 border border-cyan/40 text-cyan px-4 py-3 rounded-xl shadow-[0_0_20px_rgba(0,240,255,0.25)] flex items-center gap-2.5 text-xs animate-bounce font-medium">
          <Sparkles className="w-4 h-4 text-cyan flex-shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Floating Control Menu */}
      <div className="fixed bottom-6 right-6 z-[98]">
        {!open ? (
          <button
            onClick={() => setOpen(true)}
            className="w-12 h-12 rounded-full bg-slate-900 hover:bg-slate-800 text-cyan border border-cyan/40 flex items-center justify-center cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-transform hover:scale-105"
            title="Demo Mode Panel"
          >
            <Play className="w-5 h-5 text-cyan" />
          </button>
        ) : (
          <div className="w-72 bg-card border border-border rounded-xl p-4 shadow-2xl space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/60 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan" /> Demo Control Room
              </span>
              <button
                onClick={() => setOpen(false)}
                className="text-[10px] text-slate-500 hover:text-white uppercase font-bold cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* AI Model Details */}
            <div className="bg-slate-950 p-2.5 rounded-lg border border-border/80 text-[10px] space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Core Parser Model:</span>
                <span className="text-slate-300 font-mono">Gemini 1.5 Flash</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Trigger Type:</span>
                <span className="text-cyan font-semibold">Rule-Based auditable</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Active Persona:</span>
                <span className="text-emerald-400 font-semibold">Rajesh Kumar</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <button
                onClick={handleReset}
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 border border-border text-white text-xs font-bold py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Reset Seed Persona State
              </button>

              <button
                onClick={handleExpenseSimulate}
                disabled={loading}
                className="w-full bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/30 text-rose-400 text-xs font-bold py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Simulate ₹2 Lakh Medical Bill
              </button>
            </div>

            <div className="text-[9px] text-slate-500 text-center leading-relaxed">
              Resets restore initial goals & 24mo transactions to guarantee triggers fire.
            </div>
          </div>
        )}
      </div>
    </>
  );
}
