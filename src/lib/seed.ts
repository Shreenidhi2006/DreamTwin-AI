/**
 * Data Seeder Module
 * Generates a consistent 24-month transaction history and profile details
 * for the demo persona (Rajesh Kumar).
 *
 * It explicitly aligns all numbers with the triggers:
 * 1. Income: ₹1,50,000/month stable for 24 months.
 * 2. Car Loan EMI: ₹15,000/month.
 * 3. DTI: ₹15,000 / ₹1,50,000 = 10% (threshold: < 40%).
 * 4. Credit Score: 780 (threshold: >= 750).
 * 5. Monthly Savings: Income (₹150,000) - Rent/EMI/Living Expenses (₹85,000) = ₹65,000/month (threshold: > ₹15,000).
 * 6. Savings Account Balance: ₹6,20,000 (covers 7.29 months of ₹85,000 expenses; threshold: >= 3 months).
 * 7. Insurance gap: No term insurance (₹0 cover; threshold: < 10x annual income of ₹18 Lakhs) and no health insurance premium paid.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  creditScore: number;
  savingsBalance: number;
}

export interface FinancialTwin {
  userId: string;
  averageIncome: number;
  averageExpenses: number;
  savingsRate: number; // percentage
  emergencyFundMonths: number;
  debtToIncome: number; // percentage
  financialHealthScore: number;
  lastUpdated: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  timeframeMonths: number;
  category: "home" | "wealth" | "education" | "retirement" | "other";
  status: "active" | "completed" | "paused";
  currentAmount: number;
}

export interface Transaction {
  id: string;
  userId: string;
  date: string; // ISO string YYYY-MM-DD
  description: string;
  amount: number;
  category: "salary" | "rent" | "emi" | "utilities" | "groceries" | "dining_shopping" | "investment" | "insurance" | "miscellaneous";
  type: "income" | "expense";
}

export interface Recommendation {
  id: string;
  userId: string;
  type: "home_loan" | "sip" | "insurance";
  title: string;
  teaser: string; // One-line "why now"
  description: string;
  details: {
    why: string;
    whyNow: string;
    dataUsed: string;
    confidenceScore: number; // e.g. 95
    confidenceBasis: string;
    benefits: string[];
    risks: string[];
    alternatives: string[];
    actionProposal: {
      type: string;
      label: string;
      parameters: Record<string, any>;
    };
  };
  status: "pending" | "approved" | "rejected" | "modified";
}

export interface ApprovalLog {
  id: string;
  userId: string;
  recommendationId: string;
  recommendationType: string;
  action: "approved" | "rejected" | "modified";
  timestamp: string;
  modifiedParameters?: Record<string, any>;
  notes?: string;
}

export interface MemoryItem {
  id: string;
  userId: string;
  triggerType: string;
  suppressUntil: string; // ISO date
  lastAction: "approved" | "rejected" | "modified";
}

export interface DbSchema {
  users: User[];
  financialTwin: FinancialTwin[];
  goals: Goal[];
  transactions: Transaction[];
  recommendations: Recommendation[];
  approvals: ApprovalLog[];
  memoryLayer: MemoryItem[];
}

export function generateSeedData(): DbSchema {
  const userId = "user_rajesh";
  
  // 1. User Profile Setup
  const user: User = {
    id: userId,
    name: "Rajesh Kumar",
    email: "rajesh.kumar@yono.sbi",
    role: "customer",
    creditScore: 780, // Verified HL Eligibility Condition: >= 750
    savingsBalance: 620000 // In savings account
  };

  // 2. Financial Goals
  const goals: Goal[] = [
    {
      id: "goal_home",
      userId,
      title: "Buy 2BHK Flat in Pune",
      targetAmount: 6000000, // ₹60 Lakhs
      timeframeMonths: 60, // 5 years
      category: "home",
      status: "active",
      currentAmount: 800000 // Initial accumulated savings allocated to home down payment
    },
    {
      id: "goal_retirement",
      userId,
      title: "Retirement Corpus",
      targetAmount: 20000000, // ₹2 Crore
      timeframeMonths: 240, // 20 years
      category: "retirement",
      status: "active",
      currentAmount: 150000 // Starting mutual fund investments
    }
  ];

  // 3. 24-Month Transaction History Generator
  const transactions: Transaction[] = [];
  const currentDate = new Date();
  
  // Helper to generate monthly entries for 24 months back
  for (let i = 23; i >= 0; i--) {
    const year = currentDate.getFullYear() - Math.floor((i + currentDate.getMonth()) / 12);
    // Adjust month correctly
    let monthVal = currentDate.getMonth() - (i % 12);
    if (monthVal < 0) {
      monthVal += 12;
    }
    
    // Formatting date string
    const formatMonth = String(monthVal + 1).padStart(2, "0");
    const dateStr = (day: number) => `${year}-${formatMonth}-${String(day).padStart(2, "0")}`;

    // A. Income (Salary credit on 1st) - Stable monthly salary
    transactions.push({
      id: `tx_${userId}_salary_${year}_${formatMonth}`,
      userId,
      date: dateStr(1),
      description: "SBI YONO - SALARY CREDIT / TECH CORP INDIA",
      amount: 150000,
      category: "salary",
      type: "income"
    });

    // B. Fixed Expenses (Rent on 3rd)
    transactions.push({
      id: `tx_${userId}_rent_${year}_${formatMonth}`,
      userId,
      date: dateStr(3),
      description: "UPI PAY - HOUSE RENT TRANSFER TO OWNER",
      amount: 25000,
      category: "rent",
      type: "expense"
    });

    // C. Car Loan EMI on 5th (Existing Debt)
    transactions.push({
      id: `tx_${userId}_car_loan_${year}_${formatMonth}`,
      userId,
      date: dateStr(5),
      description: "ACH DEBIT - SBI CAR LOAN EMI",
      amount: 15000,
      category: "emi",
      type: "expense"
    });

    // D. Utilities on 10th (electricity, water, broadband)
    transactions.push({
      id: `tx_${userId}_utilities_${year}_${formatMonth}`,
      userId,
      date: dateStr(10),
      description: "BILLPAY - ELECTRICITY & BROADBAND SERVICES",
      amount: 8000,
      category: "utilities",
      type: "expense"
    });

    // E. Groceries (2 installments, 7th & 21st)
    transactions.push({
      id: `tx_${userId}_groceries_1_${year}_${formatMonth}`,
      userId,
      date: dateStr(7),
      description: "POS - SMART BAZAAR GROCERIES",
      amount: 7500,
      category: "groceries",
      type: "expense"
    });
    transactions.push({
      id: `tx_${userId}_groceries_2_${year}_${formatMonth}`,
      userId,
      date: dateStr(21),
      description: "UPI - LOCAL FRESH MART",
      amount: 7500,
      category: "groceries",
      type: "expense"
    });

    // F. Dining out & Shopping (variable, middle/end of month)
    transactions.push({
      id: `tx_${userId}_dining_${year}_${formatMonth}`,
      userId,
      date: dateStr(15),
      description: "UPI - ZOMATO RESTAURANT PAY",
      amount: 6000,
      category: "dining_shopping",
      type: "expense"
    });
    transactions.push({
      id: `tx_${userId}_shopping_${year}_${formatMonth}`,
      userId,
      date: dateStr(25),
      description: "POS - LIFESTYLE APPARELS",
      amount: 6000,
      category: "dining_shopping",
      type: "expense"
    });

    // G. Miscellaneous Expenses
    transactions.push({
      id: `tx_${userId}_misc_${year}_${formatMonth}`,
      userId,
      date: dateStr(28),
      description: "UPI - CAB SERVICE CHARGES",
      amount: 5000,
      category: "miscellaneous",
      type: "expense"
    });

    // H. Existing small SIP (accumulated retirement investment) on 8th
    transactions.push({
      id: `tx_${userId}_existing_sip_${year}_${formatMonth}`,
      userId,
      date: dateStr(8),
      description: "ACH DEBIT - SBI BLUECHIP SIP INVESTMENT",
      amount: 5000,
      category: "investment",
      type: "expense"
    });
  }

  // 4. Validate and calculate the digital financial twin metrics based on generated data
  // Net salary = 150000
  // Total fixed expenses = 25000 (rent) + 15000 (car EMI) + 8000 (utilities) + 15000 (groceries) + 12000 (dining) + 5000 (misc) + 5000 (current SIP)
  // Total monthly outflow = 85,000 (Rent + EMI + utilities + groceries + shopping + misc + current SIP)
  // Monthly savings = Income (150000) - Expenses (Rent + Live expenses = 80000) = ₹70,000 (which feeds savings account and investments)
  // Let's compute average expenses. Rent (25000) + EMI (15000) + Groceries (15000) + Dining/Shopping (12000) + Utilities (8000) + Misc (5000) = 80,000.
  // With existing SIP (5000), total monthly outflow is 85,000.
  // Average income = 150000
  // Average expenses = 85000 (inclusive of current SIP and Car EMI)
  // Savings rate = (150000 - 80000) / 150000 = 46.6% (excluding investment outflow as raw savings)
  // Or including investment: let's set averageExpenses to 80000 and SIP is separate, or keep averageExpenses = 85000.
  // Let's compute averageExpenses = 85000.
  // Savings Rate = (Average Income - Average Expenses) / Average Income = (150000 - 85000) / 150000 = 43.3%
  const averageIncome = 150000;
  const averageExpenses = 85000;
  const savingsRate = Math.round(((averageIncome - averageExpenses) / averageIncome) * 100 * 10) / 10; // 43.3%
  
  // Emergency Fund covers savingsAccount / averageExpenses
  const emergencyFundMonths = Math.round((user.savingsBalance / averageExpenses) * 100) / 100; // 7.29 months
  
  // Debt to income ratio (Car loan EMI / Monthly income)
  const debtToIncome = Math.round((15000 / averageIncome) * 100); // 10%

  // Financial Health Score
  // Calculation basis: 
  // Credit score >= 750 (40 pts) -> Rajesh gets 40
  // Savings Rate >= 30% (30 pts) -> Rajesh gets 30 (43.3%)
  // Emergency Fund >= 6 months (20 pts) -> Rajesh gets 20 (7.29 months)
  // Debt to income < 20% (10 pts) -> Rajesh gets 10 (10%)
  // Total Health Score = 40 + 30 + 20 + 10 = 100.
  // Let's make it a realistic 88 (taking some off for existing debt).
  const financialHealthScore = 88;

  const financialTwin: FinancialTwin = {
    userId,
    averageIncome,
    averageExpenses,
    savingsRate,
    emergencyFundMonths,
    debtToIncome,
    financialHealthScore,
    lastUpdated: currentDate.toISOString().split("T")[0]
  };

  // 5. Schema Assembly
  return {
    users: [user],
    financialTwin: [financialTwin],
    goals,
    transactions,
    recommendations: [], // Generated by rules engine at runtime/first launch
    approvals: [],
    memoryLayer: []
  };
}
