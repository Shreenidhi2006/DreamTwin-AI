import { NextResponse } from "next/server";
import * as db from "@/lib/db";
import { evaluateTriggers } from "@/lib/triggers";

export async function POST(request: Request) {
  try {
    const { recommendationId, action, modifiedParameters, userId } = await request.json();

    if (!recommendationId || !action) {
      return NextResponse.json({ success: false, error: "Missing required fields: recommendationId, action" }, { status: 400 });
    }

    const targetUserId = userId || "user_rajesh";

    // Call data-access layer to log the decision
    const log = await db.saveApproval(targetUserId, targetUserId, recommendationId, action, modifiedParameters);

    // Re-evaluate triggers (to sync the recommendations list and reflect the state changes on UI)
    await evaluateTriggers(targetUserId);

    const updatedRecs = await db.getRecommendations(targetUserId, targetUserId);
    const updatedGoals = await db.getGoals(targetUserId, targetUserId);
    const updatedTwin = await db.getTwin(targetUserId, targetUserId);

    return NextResponse.json({
      success: true,
      data: {
        log,
        recommendations: updatedRecs,
        goals: updatedGoals,
        twin: updatedTwin
      }
    });
  } catch (error: any) {
    console.error("API POST Approve Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
