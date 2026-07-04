"use client";

import React, { useState, useEffect } from "react";
import TwinCreation from "@/components/TwinCreation";
import Dashboard from "@/components/Dashboard";
import DemoControl from "@/components/DemoControl";
import { RefreshCw } from "lucide-react";

export default function Home() {
  const [dbData, setDbData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // 1. Fetch current database state from API
  const fetchDbState = async () => {
    try {
      const res = await fetch("/api/db");
      const result = await res.json();
      if (result.success) {
        setDbData(result.data);
        
        // Decide whether to show onboarding
        // If goals are empty, or if we haven't set onboarded flag in localStorage
        const onboardedFlag = localStorage.getItem("dreamtwin_onboarded");
        
        if (!onboardedFlag || result.data.goals.length === 0) {
          setShowOnboarding(true);
        } else {
          setShowOnboarding(false);
        }
      } else {
        console.error("Failed to load db status:", result.error);
      }
    } catch (e) {
      console.error("API error loading DB:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDbState();
  }, []);

  // 2. Onboarding complete callback
  const handleOnboardingComplete = async (parsedGoal: any) => {
    // Set onboarding flag in localStorage
    localStorage.setItem("dreamtwin_onboarded", "true");
    setLoading(true);
    // Reload state which will now have the new goal and recommendations
    await fetchDbState();
  };

  // 3. Floating Reset Complete Callback
  const handleResetComplete = async () => {
    // Clear onboarding flag to let them run the full demo again
    localStorage.removeItem("dreamtwin_onboarded");
    setLoading(true);
    await fetchDbState();
  };

  // 4. Simulate Expense Callback
  const handleSimulateExpense = async (description: string, amount: number, category: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_transaction",
          description,
          amount,
          category
        })
      });
      const result = await response.json();
      if (result.success) {
        setDbData(result.data);
      } else {
        alert("Failed to inject transaction: " + result.error);
      }
    } catch (e) {
      console.error(e);
      alert("Error adding transaction.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030a16] flex flex-col justify-center items-center text-white">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-8 h-8 text-cyan animate-spin" />
          <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">Loading DreamTwin Core...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030a16] text-white selection:bg-cyan/30">
      {showOnboarding ? (
        <TwinCreation onComplete={handleOnboardingComplete} />
      ) : (
        dbData && (
          <Dashboard
            data={dbData}
            onRefresh={fetchDbState}
            onSimulateExpense={handleSimulateExpense}
          />
        )
      )}

      {/* Floating Demo Actions */}
      <DemoControl
        onResetComplete={handleResetComplete}
        onSimulateExpense={handleSimulateExpense}
      />
    </div>
  );
}
