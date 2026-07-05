"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export interface AppContextType {
  user: any;
  twin: any;
  goals: any[];
  transactions: any[];
  recommendations: any[];
  approvals: any[];
  loading: boolean;
  persona: "user_rajesh" | "user_ananya";
  splashPlayed: boolean;
  setSplashPlayed: (val: boolean) => void;
  fetchDbState: () => Promise<void>;
  handleResetComplete: () => Promise<void>;
  handleSimulateExpense: (description: string, amount: number, category: string) => Promise<void>;
  handleAction: (recId: string, action: "approved" | "rejected" | "modified", modifiedParams?: Record<string, any>) => Promise<void>;
  switchPersona: (personaId: "user_rajesh" | "user_ananya") => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const [persona, setPersona] = useState<"user_rajesh" | "user_ananya">("user_rajesh");

  const [splashPlayed, setSplashPlayedState] = useState<boolean>(false);

  const [dbData, setDbData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Read state on client mount only to avoid hydration mismatch
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedPersona = sessionStorage.getItem("dreamtwin_persona") as any;
      if (savedPersona === "user_rajesh" || savedPersona === "user_ananya") {
        setPersona(savedPersona);
      }
      const savedSplash = sessionStorage.getItem("dreamtwin_splash_played") === "true";
      setSplashPlayedState(savedSplash);
    }
  }, []);

  const setSplashPlayed = (val: boolean) => {
    setSplashPlayedState(val);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("dreamtwin_splash_played", val ? "true" : "false");
    }
  };

  const fetchDbState = async (targetPersona = persona) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/db?userId=${targetPersona}`);
      const result = await res.json();
      if (result.success) {
        setDbData(result.data);
      } else {
        console.error("Failed to load db status:", result.error);
      }
    } catch (e) {
      console.error("API error loading DB:", e);
    } finally {
      setLoading(false);
    }
  };

  const switchPersona = async (personaId: "user_rajesh" | "user_ananya") => {
    setPersona(personaId);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("dreamtwin_persona", personaId);
    }
    // Set splash played to false so they see the loading splash for the new persona!
    setSplashPlayed(false);
    await fetchDbState(personaId);
    router.push("/home");
  };

  const handleResetComplete = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset", userId: persona })
      });
      const result = await res.json();
      if (result.success) {
        setDbData(result.data);
      }
    } catch (e) {
      console.error("API error resetting DB:", e);
    } finally {
      setLoading(false);
    }
  };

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
          category,
          userId: persona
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

  const handleAction = async (recId: string, action: "approved" | "rejected" | "modified", modifiedParams?: Record<string, any>) => {
    setLoading(true);
    try {
      const response = await fetch("/api/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recommendationId: recId,
          action,
          modifiedParameters: modifiedParams,
          userId: persona
        })
      });
      const res = await response.json();
      if (res.success) {
        await fetchDbState(persona);
      } else {
        alert("Action failed: " + res.error);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to submit approval.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDbState();
  }, [persona]);

  return (
    <AppContext.Provider
      value={{
        user: dbData?.user || null,
        twin: dbData?.twin || null,
        goals: dbData?.goals || [],
        transactions: dbData?.transactions || [],
        recommendations: dbData?.recommendations || [],
        approvals: dbData?.approvals || [],
        loading,
        persona,
        splashPlayed,
        setSplashPlayed,
        fetchDbState,
        handleResetComplete,
        handleSimulateExpense,
        handleAction,
        switchPersona
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
