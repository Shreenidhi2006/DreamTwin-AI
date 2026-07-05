import { NextResponse } from "next/server";
import * as db from "@/lib/db";
import { evaluateTriggers } from "@/lib/triggers";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || "user_rajesh";
    const user = await db.getUser(userId, userId);
    const twin = await db.getTwin(userId, userId);
    const goals = await db.getGoals(userId, userId);
    const transactions = await db.getTransactions(userId, userId);
    const recommendations = await db.getRecommendations(userId, userId);
    const approvals = await db.getApprovals(userId, userId);

    return NextResponse.json({
      success: true,
      data: { user, twin, goals, transactions, recommendations, approvals }
    });
  } catch (error: any) {
    console.error("API GET DB Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // Parse request body if available
    let body: any = {};
    try {
      body = await request.json();
    } catch (e) {
      // Body might be empty, ignore
    }

    const { action, description, amount, category } = body;
    const userId = body.userId || "user_rajesh";
    
    if (action === "add_transaction") {
      // 1. Insert transaction via single data-access layer
      await db.addTransaction(userId, userId, {
        date: new Date().toISOString().split("T")[0],
        description: description || "Simulated Transaction",
        amount: Number(amount) || 1000,
        category: category || "miscellaneous",
        type: "expense"
      });

      // 2. Adjust savings balance and health score to respond dynamically
      const user = await db.getUser(userId, userId);
      const twin = await db.getTwin(userId, userId);
      if (user && twin) {
        const newBalance = Math.max(0, user.savingsBalance - (Number(amount) || 0));
        
        // Update user savings balance directly
        await db.updateUser(userId, userId, {
          savingsBalance: newBalance
        });

        // Now calculate new twin metrics: average expenses, savings rate, emergency cover, health score
        const activeExpenses = twin.averageExpenses;
        const newEmergencyMonths = Math.round((newBalance / activeExpenses) * 100) / 100;
        
        // Dynamic Health Score drop due to reserve depletion
        let newHealthScore = twin.financialHealthScore;
        if (newEmergencyMonths < 3) {
          newHealthScore = Math.max(50, newHealthScore - 25); // Severe drop
        } else if (newEmergencyMonths < 6) {
          newHealthScore = Math.max(65, newHealthScore - 12); // Moderate drop
        }

        await db.updateTwin(userId, userId, {
          emergencyFundMonths: newEmergencyMonths,
          financialHealthScore: newHealthScore
        });
      }

      // 3. Re-evaluate triggers
      await evaluateTriggers(userId);
    } else {
      // Default: Reset database
      await db.resetDatabase(userId);
      await evaluateTriggers(userId);
    }
    
    // Fetch updated state
    const user = await db.getUser(userId, userId);
    const twin = await db.getTwin(userId, userId);
    const goals = await db.getGoals(userId, userId);
    const transactions = await db.getTransactions(userId, userId);
    const recommendations = await db.getRecommendations(userId, userId);
    const approvals = await db.getApprovals(userId, userId);

    return NextResponse.json({
      success: true,
      message: action === "add_transaction" ? "Transaction added successfully" : "Database reset and triggers re-evaluated successfully",
      data: { user, twin, goals, transactions, recommendations, approvals }
    });
  } catch (error: any) {
    console.error("API POST DB Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
