import { NextResponse } from "next/server";
import { parseGoal } from "@/lib/gemini";
import * as db from "@/lib/db";
import { evaluateTriggers } from "@/lib/triggers";

export async function POST(request: Request) {
  try {
    const { inputText, userId } = await request.json();

    if (!inputText) {
      return NextResponse.json({ success: false, error: "Missing goal input text" }, { status: 400 });
    }

    const targetUserId = userId || "user_rajesh";

    // 1. Parse natural language goal using AI/fallback engine
    const parsed = await parseGoal(inputText);

    // 2. Add goal to database via single data-access layer
    const newGoal = await db.addGoal(targetUserId, targetUserId, {
      title: parsed.title,
      targetAmount: parsed.targetAmount,
      timeframeMonths: parsed.timeframeMonths,
      category: parsed.category,
      status: "active",
      currentAmount: 0 // Starts empty
    });

    // 3. Re-run triggers because a new goal might trigger the Home Loan readiness rule
    await evaluateTriggers(targetUserId);

    // 4. Return the new goal and updated list of goals
    const updatedGoals = await db.getGoals(targetUserId, targetUserId);
    const updatedRecs = await db.getRecommendations(targetUserId, targetUserId);

    return NextResponse.json({
      success: true,
      data: {
        parsed,
        newGoal,
        goals: updatedGoals,
        recommendations: updatedRecs
      }
    });
  } catch (error: any) {
    console.error("API POST Parse Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
