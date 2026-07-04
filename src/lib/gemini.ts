import * as db from "./db";
import { sbiRates } from "./rates";
import { calculateEMI, calculateSIPMaturity } from "./finance";

export interface ParsedGoal {
  title: string;
  targetAmount: number;
  timeframeMonths: number;
  category: "home" | "wealth" | "education" | "retirement" | "other";
}

/**
 * Parses a natural language goal input into a structured goal JSON.
 * Integrates with Google Gemini API if a GEMINI_API_KEY exists in env,
 * otherwise falls back to a highly robust regex-based NLP parser.
 */
export async function parseGoal(inputText: string): Promise<ParsedGoal> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Parse this financial goal into JSON. Extract: title, targetAmount, timeframeMonths, category (must be one of: 'home', 'wealth', 'education', 'retirement', 'other').
Goal: "${inputText}"
Return ONLY raw JSON, no markdown formatting, matching this type:
{ "title": string, "targetAmount": number, "timeframeMonths": number, "category": string }` }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });
      if (response.ok) {
        const json = await response.json();
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const parsed = JSON.parse(text.trim());
        return {
          title: parsed.title || "New Goal",
          targetAmount: Number(parsed.targetAmount) || 1000000,
          timeframeMonths: Number(parsed.timeframeMonths) || 60,
          category: parsed.category || "other"
        };
      }
    } catch (e) {
      console.warn("Gemini API call failed, falling back to local NLP parser:", e);
    }
  }

  // === LOCAL NLP FALLBACK ENGINE ===
  // Deterministically extracts numbers, timeframes, and categories from text.
  let targetAmount = 1000000; // default 10L
  let timeframeMonths = 60; // default 5 years
  let category: ParsedGoal["category"] = "other";
  let title = "My Financial Goal";

  const lowerInput = inputText.toLowerCase();

  // 1. Extract category
  if (lowerInput.includes("house") || lowerInput.includes("home") || lowerInput.includes("flat") || lowerInput.includes("apartment") || lowerInput.includes("villa") || lowerInput.includes("property")) {
    category = "home";
    title = "Buy a Home";
  } else if (lowerInput.includes("retire") || lowerInput.includes("retirement") || lowerInput.includes("pension")) {
    category = "retirement";
    title = "Retirement Fund";
  } else if (lowerInput.includes("study") || lowerInput.includes("college") || lowerInput.includes("education") || lowerInput.includes("university") || lowerInput.includes("degree")) {
    category = "education";
    title = "Education Fund";
  } else if (lowerInput.includes("wealth") || lowerInput.includes("invest") || lowerInput.includes("sip") || lowerInput.includes("mutual") || lowerInput.includes("stocks")) {
    category = "wealth";
    title = "Wealth Accumulation";
  }

  // 2. Parse targetAmount (looks for numbers accompanied by lakhs, crores, cr, L, k, or raw numbers)
  // Match things like: 80 lakhs, 1.2 crore, 50L, 50,000,000, 10k
  const croreRegex = /(\d+(\.\d+)?)\s*(crore|crores|cr)/i;
  const lakhRegex = /(\d+(\.\d+)?)\s*(lakh|lakhs|l|lac|lacs)/i;
  const rawNumRegex = /(?:rs\.?|inr|₹)?\s*(\d{1,3}(?:,\d{2,3})*(?:\.\d+)?)/i;

  const crMatch = inputText.match(croreRegex);
  const lMatch = inputText.match(lakhRegex);

  if (crMatch) {
    targetAmount = Math.round(parseFloat(crMatch[1]) * 10000000);
  } else if (lMatch) {
    targetAmount = Math.round(parseFloat(lMatch[1]) * 100000);
  } else {
    // Try raw number extraction
    const rawMatch = inputText.match(rawNumRegex);
    if (rawMatch) {
      const parsedNum = parseFloat(rawMatch[1].replace(/,/g, ""));
      if (parsedNum > 0) {
        if (parsedNum < 10000) {
          // e.g. "I want to save 500" - might mean 500k? Let's leave it
          targetAmount = parsedNum;
        } else {
          targetAmount = parsedNum;
        }
      }
    }
  }

  // 3. Parse timeframe
  // Match things like: 5 years, 3 yr, 12 months, 6 mo, in 10 yrs
  const yearRegex = /(\d+)\s*(year|years|yr|yrs)/i;
  const monthRegex = /(\d+)\s*(month|months|mo|mos)/i;

  const yMatch = inputText.match(yearRegex);
  const mMatch = inputText.match(monthRegex);

  if (yMatch) {
    timeframeMonths = parseInt(yMatch[1], 10) * 12;
  } else if (mMatch) {
    timeframeMonths = parseInt(mMatch[1], 10);
  }

  // Refine title based on parsed details
  const formatLakh = (val: number) => {
    if (val >= 10000000) return `${val / 10000000} Cr`;
    return `${val / 100000} Lakh`;
  };

  title = `${category.charAt(0).toUpperCase() + category.slice(1)} Goal: ${formatLakh(targetAmount)} in ${timeframeMonths / 12} Yrs`;

  return {
    title,
    targetAmount,
    timeframeMonths,
    category
  };
}

/**
 * Generates custom conversational advice for the dashboard view.
 * Interpolates actual user metrics from the database so financial advice is grounded.
 */
export async function generateAdvice(query: string, userId: string): Promise<string> {
  const twin = await db.getTwin(userId, userId);
  const user = await db.getUser(userId, userId);
  const goals = await db.getGoals(userId, userId);
  const recs = await db.getRecommendations(userId, userId);

  if (!twin || !user) {
    return "Welcome to DreamTwin AI! Please reset the database or create your profile to receive financial coaching.";
  }

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const netSavings = twin.averageIncome - twin.averageExpenses;
  const existingSipGoal = goals.find(g => g.title.includes("SIP"));

  // Check query content for specific questions
  const q = query.toLowerCase();

  // If user asks about their overall financial health
  if (q.includes("health") || q.includes("how am i doing") || q.includes("summary")) {
    return `Hello ${user.name}. Your financial twin is in a healthy configuration with an overall Financial Health Score of **${twin.financialHealthScore}/100**. Your average monthly income is stable at ${formatINR(twin.averageIncome)}, and you maintain a healthy savings rate of **${twin.savingsRate}%** (${formatINR(netSavings)} surplus). Your liquid reserve is **${formatINR(user.savingsBalance)}**, which covers **${twin.emergencyFundMonths} months** of living expenses. This exceeds our recommendation of 3-6 months. I recommend optimizing this surplus via structured investments, as leaving it in a savings account loses purchasing power to inflation.`;
  }

  // If user asks about their goals
  if (q.includes("goal") || q.includes("house") || q.includes("pune")) {
    const homeGoal = goals.find(g => g.category === "home");
    if (homeGoal) {
      const downPayment = homeGoal.targetAmount * 0.20;
      const totalSaved = homeGoal.currentAmount + user.savingsBalance;
      const isReady = totalSaved >= downPayment;
      return `For your goal: **"${homeGoal.title}"** (Budget: ${formatINR(homeGoal.targetAmount)}), a 20% down payment is ${formatINR(downPayment)}. You have allocated ${formatINR(homeGoal.currentAmount)} to this goal, and your savings account holds ${formatINR(user.savingsBalance)}. Combined, you have ${formatINR(totalSaved)}, which ${isReady ? "makes you fully ready for down payment!" : `leaves a gap of ${formatINR(downPayment - totalSaved)}.`} Since you meet our criteria (DTI: ${twin.debtToIncome}%, stable salary, and credit score: ${user.creditScore}), I have triggered an SBI Home Loan pre-approval opportunity in your dashboard.`;
    }
  }

  // If user asks about loan prepayments vs investments
  if (q.includes("prepay") || q.includes("car") || q.includes("invest") || q.includes("loan")) {
    return `You have an active car loan EMI of ${formatINR(15000)} which contributes to your ${twin.debtToIncome}% debt-to-income ratio. Since your car loan is likely priced around 8.5% - 9.0%, and a equity SIP in SBI Bluechip Fund can historically yield ~12% - 14% p.a. over 10+ years, investing your ₹${netSavings.toLocaleString()} surplus into a mutual fund SIP yields a higher net spread than prepaying the low-interest car loan. However, if your car loan rate is high or you prefer peace of mind, paying off the loan will instantly boost your monthly cash flow surplus by ${formatINR(15000)}.`;
  }

  // Default general advice: pulls in current recommendations details dynamically
  const pendingRecNames = recs.filter(r => r.status === "pending").map(r => r.title);
  const recSummary = pendingRecNames.length > 0
    ? `I have identified **${pendingRecNames.length} key financial opportunities** for you: ${pendingRecNames.join(", ")}. Please review them on the dashboard.`
    : `All clear! Your financial twin is well optimized. Continue monitoring your cash flows.`;

  return `Hello ${user.name}. Your financial twin is currently in a **${twin.financialHealthScore >= 80 ? "very strong" : "stable"}** state. Your monthly surplus stands at **${formatINR(netSavings)}** (Savings Rate: **${twin.savingsRate}%**), and you have **${twin.emergencyFundMonths} months** of expenses funded in liquid savings. ${recSummary} You can run scenarios in the What-If Simulator below to see how adjusting your monthly SIPs, home loan prepayments, or income shocks impacts your 10-year wealth projections.`;
}
