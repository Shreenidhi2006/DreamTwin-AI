"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldAlert, Sparkles, Check, Trash2, Edit3, Info, AlertTriangle } from "lucide-react";
import { Recommendation } from "@/lib/seed";

interface ExplainabilityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  recommendation: Recommendation | null;
  onAction: (recId: string, action: "approved" | "rejected" | "modified", modifiedParams?: Record<string, any>) => Promise<void>;
}

export default function ExplainabilityDrawer({ isOpen, onClose, recommendation, onAction }: ExplainabilityDrawerProps) {
  const [isModifying, setIsModifying] = useState(false);
  const [modifiedParams, setModifiedParams] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (recommendation) {
      setModifiedParams({ ...recommendation.details.actionProposal.parameters });
      setIsModifying(false);
    }
  }, [recommendation]);

  if (!recommendation) return null;

  const { details } = recommendation;

  const handleParamChange = (key: string, value: any) => {
    setModifiedParams(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleActionClick = async (action: "approved" | "rejected" | "modified") => {
    setLoading(true);
    try {
      await onAction(recommendation.id, action, action === "modified" ? modifiedParams : undefined);
      onClose();
    } catch (e) {
      console.error(e);
      alert("Failed to submit decision.");
    } finally {
      setLoading(false);
    }
  };

  const renderModificationForm = () => {
    if (recommendation.type === "sip") {
      return (
        <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-border">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan">Modify SIP Parameters</h4>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Monthly Investment (₹)</label>
            <input
              type="number"
              step="1000"
              min="1000"
              value={modifiedParams.amount || 10000}
              onChange={(e) => handleParamChange("amount", Number(e.target.value))}
              className="w-full bg-slate-900 border border-border focus:border-cyan rounded p-2 text-sm outline-none text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Debit Date</label>
            <select
              value={modifiedParams.debitDate || 5}
              onChange={(e) => handleParamChange("debitDate", Number(e.target.value))}
              className="w-full bg-slate-900 border border-border focus:border-cyan rounded p-2 text-sm outline-none text-white"
            >
              <option value={1}>1st of the month</option>
              <option value={5}>5th of the month (Post Salary)</option>
              <option value={10}>10th of the month</option>
              <option value={15}>15th of the month</option>
            </select>
          </div>
        </div>
      );
    }

    if (recommendation.type === "home_loan") {
      return (
        <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-border">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan">Modify Home Loan Parameters</h4>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Proposed Loan Amount (₹)</label>
            <input
              type="number"
              step="50000"
              value={modifiedParams.loanAmount || 4800000}
              onChange={(e) => handleParamChange("loanAmount", Number(e.target.value))}
              className="w-full bg-slate-900 border border-border focus:border-cyan rounded p-2 text-sm outline-none text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Tenure (Months)</label>
            <input
              type="number"
              step="12"
              min="60"
              max="360"
              value={modifiedParams.tenureMonths || 240}
              onChange={(e) => handleParamChange("tenureMonths", Number(e.target.value))}
              className="w-full bg-slate-900 border border-border focus:border-cyan rounded p-2 text-sm outline-none text-white"
            />
          </div>
        </div>
      );
    }

    if (recommendation.type === "insurance") {
      return (
        <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-border">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan">Modify Insurance Covers</h4>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Term Life Cover (₹)</label>
            <input
              type="number"
              step="1000000"
              value={modifiedParams.termCover || 20000000}
              onChange={(e) => handleParamChange("termCover", Number(e.target.value))}
              className="w-full bg-slate-900 border border-border focus:border-cyan rounded p-2 text-sm outline-none text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Health Cover (₹)</label>
            <input
              type="number"
              step="100000"
              value={modifiedParams.healthCover || 1000000}
              onChange={(e) => handleParamChange("healthCover", Number(e.target.value))}
              className="w-full bg-slate-900 border border-border focus:border-cyan rounded p-2 text-sm outline-none text-white"
            />
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay Background */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 z-40 backdrop-blur-sm cursor-pointer"
          />

          {/* Side Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-card border-l border-border z-50 overflow-y-auto flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-border flex items-center justify-between bg-slate-950/40 sticky top-0 backdrop-blur-md z-10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan" />
                <h3 className="font-bold text-lg text-white">YONO Opportunity Details</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 flex-1 space-y-6">
              {/* Teaser Header Card */}
              <div className="bg-gradient-to-r from-cyan/10 to-transparent border border-cyan/20 p-4 rounded-xl">
                <h4 className="font-bold text-white mb-1 text-base">{recommendation.title}</h4>
                <p className="text-slate-300 text-xs leading-relaxed">{recommendation.description}</p>
              </div>

              {/* compliance audit panel */}
              <div className="space-y-4 text-sm">
                <div>
                  <h5 className="text-xs font-bold text-cyan uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-cyan" /> Why:
                  </h5>
                  <p className="text-slate-300 bg-slate-950/50 p-3 rounded-lg border border-border/60 text-xs leading-relaxed">
                    {details.why}
                  </p>
                </div>

                <div>
                  <h5 className="text-xs font-bold text-cyan uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan" /> Why now:
                  </h5>
                  <p className="text-slate-300 bg-slate-950/50 p-3 rounded-lg border border-border/60 text-xs leading-relaxed">
                    {details.whyNow}
                  </p>
                </div>

                <div>
                  <h5 className="text-xs font-bold text-cyan uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-cyan" /> Data used:
                  </h5>
                  <code className="block text-slate-300 bg-slate-950 p-3 rounded-lg border border-border text-[11px] font-mono whitespace-normal">
                    {details.dataUsed}
                  </code>
                </div>

                <div>
                  <h5 className="text-xs font-bold text-cyan uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-cyan" /> Confidence:
                  </h5>
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-border/60 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full border-2 border-cyan flex items-center justify-center font-bold text-sm text-cyan shadow-[0_0_10px_rgba(0,240,255,0.2)]">
                      {details.confidenceScore}%
                    </div>
                    <p className="text-slate-400 text-xs leading-relaxed flex-1">
                      {details.confidenceBasis}
                    </p>
                  </div>
                </div>

                {/* Benefits */}
                <div>
                  <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1.5">
                    Expected Benefits:
                  </h5>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-300">
                    {details.benefits.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>

                {/* Risks */}
                <div>
                  <h5 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Risks:
                  </h5>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-300">
                    {details.risks.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                {/* Alternatives */}
                <div>
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Alternatives Considered:
                  </h5>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-300">
                    {details.alternatives.map((alt, i) => (
                      <li key={i}>{alt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Parameter Editor Drawer */}
              {isModifying && renderModificationForm()}
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-border bg-slate-950 flex flex-col gap-3">
              {!isModifying ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleActionClick("approved")}
                    disabled={loading}
                    className="flex-1 bg-cyan hover:bg-cyan/80 text-background py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.3)] text-sm"
                  >
                    <Check className="w-4 h-4" /> Approve Proposal
                  </button>
                  <button
                    onClick={() => setIsModifying(true)}
                    disabled={loading}
                    className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-border px-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    <Edit3 className="w-4 h-4" /> Modify
                  </button>
                  <button
                    onClick={() => handleActionClick("rejected")}
                    disabled={loading}
                    className="bg-rose-950/30 hover:bg-rose-950/70 text-rose-400 border border-rose-900/40 p-3 rounded-xl transition-all flex items-center justify-center cursor-pointer"
                    title="Reject Opportunity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleActionClick("modified")}
                    disabled={loading}
                    className="flex-1 bg-cyan hover:bg-cyan/80 text-background py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,240,255,0.3)] text-sm"
                  >
                    <Check className="w-4 h-4" /> Submit Modified Proposal
                  </button>
                  <button
                    onClick={() => setIsModifying(false)}
                    disabled={loading}
                    className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-border px-4 rounded-xl font-bold transition-all flex items-center justify-center cursor-pointer text-sm"
                  >
                    Cancel
                  </button>
                </div>
              )}
              <div className="text-[10px] text-slate-500 text-center leading-relaxed flex items-center justify-center gap-1.5">
                <Info className="w-3.5 h-3.5" /> Nothing executes without human confirmation. Decision is logged securely in YONO.
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
