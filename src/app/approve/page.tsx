"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";

export default function ApprovePage() {
  const router = useRouter();
  const { user, handleAction } = useApp();

  const isAnanya = user?.id === "user_ananya";

  const defaultActions = isAnanya
    ? [
        { id: "step1", text: "Apply for SBI Auto Loan pre-approval", approved: true },
        { id: "step2", text: "Open SBI Recurring Deposit (RD)", approved: true },
        { id: "step3", text: "Enroll in SBI Motor Insurance", approved: true },
        { id: "step4", text: "Enroll in PMSBY Accident Insurance", approved: true }
      ]
    : [
        { id: "step1", text: "Apply for PMAY subsidy", approved: true },
        { id: "step2", text: "SBI Home Loan pre-approval", approved: true },
        { id: "step3", text: "Increase MODS to ₹15,000/month", approved: true },
        { id: "step4", text: "Enroll in PMJJBY Term Insurance", approved: true }
      ];

  const [actions, setActions] = useState(defaultActions);

  // Toggle approval state for a step
  const toggleAction = (id: string, approve: boolean) => {
    setActions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, approved: approve } : item))
    );
  };

  const handleConfirm = async () => {
    // Collect approved actions
    const approvedList = actions.filter((a) => a.approved).map((a) => a.text);
    
    // Save to sessionStorage so that Screen 7 (Progress) knows which steps were approved!
    if (typeof window !== "undefined") {
      sessionStorage.setItem("dreamtwin_approved_actions", JSON.stringify(approvedList));
      sessionStorage.setItem("dreamtwin_approval_completed", "true");
    }

    // Call API helper to record decisions for active recommendations
    const recId = isAnanya ? "rec_user_ananya_sip" : "rec_user_rajesh_home_loan";
    try {
      await handleAction(recId, "approved", { approvedSteps: approvedList });
    } catch (e) {
      console.error("Action approval logging failed:", e);
    }

    // Navigate to progress route
    router.push("/progress");
  };

  return (
    <div className="h-full flex flex-col bg-[#0B1221] select-none font-sans p-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-y-auto max-w-2xl mx-auto w-full pr-2 space-y-6 justify-center">
        
        {/* Header Block */}
        <div className="shrink-0 space-y-1">
          <span className="text-[12px] text-cyan-dt font-semibold tracking-widest uppercase block">
            SBI Security Gate
          </span>
          <h2 className="text-xl font-bold text-text-white">
            Review before DreamTwin acts.
          </h2>
          <p className="text-xs text-text-gray">
            Confirm which actions the Twin is authorized to perform on your behalf.
          </p>
        </div>

        {/* Actions Toggles List */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 space-y-4">
          <span className="text-[10px] text-text-gray font-semibold tracking-wider uppercase block">
            Authorization Toggles
          </span>

          <div className="space-y-4">
            {actions.map((act) => (
              <div key={act.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-blue/30 pb-3 last:border-0 last:pb-0 select-none">
                <div className="flex items-start gap-2.5">
                  <span className={`text-sm mt-0.5 ${act.approved ? "text-cyan-dt" : "text-text-dim"}`}>
                    {act.approved ? "✓" : "○"}
                  </span>
                  <span className={`text-xs font-medium leading-relaxed ${act.approved ? "text-text-white" : "text-text-gray"}`}>
                    {act.text}
                  </span>
                </div>

                <div className="flex bg-background border border-border-custom rounded-lg overflow-hidden shrink-0 self-end sm:self-auto text-[10px] font-bold">
                  <button
                    onClick={() => toggleAction(act.id, true)}
                    className={`px-3 py-1.5 transition-colors cursor-pointer ${
                      act.approved
                        ? "bg-cyan-dt text-background"
                        : "text-text-gray hover:text-text-white"
                    }`}
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => toggleAction(act.id, false)}
                    className={`px-3 py-1.5 transition-colors cursor-pointer ${
                      !act.approved
                        ? "bg-card-bg text-text-white border-l border-border-custom"
                        : "text-text-gray hover:text-text-white"
                    }`}
                  >
                    Skip
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Confirm Action Button */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shrink-0 space-y-4 select-none">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[10px] text-text-dim leading-relaxed max-w-sm text-center sm:text-left">
              "DreamTwin will not execute transactions or file applications without your explicit human-in-the-loop approval. You can modify or reverse any action later."
            </p>

            <button
              onClick={handleConfirm}
              className="bg-cyan-dt hover:bg-cyan-dt/85 text-background text-xs font-bold py-3 px-6 rounded-xl transition-colors cursor-pointer shadow-md w-full sm:w-auto text-center shrink-0"
            >
              Confirm approved actions →
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
