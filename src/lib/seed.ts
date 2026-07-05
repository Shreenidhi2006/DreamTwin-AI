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

function generateUserTransactions(userId: string, isAnanya: boolean): Transaction[] {
  const transactions: Transaction[] = [];
  const currentDate = new Date();
  const monthlySalary = isAnanya ? 80000 : 150000;
  const rent = isAnanya ? 15000 : 25000;
  const emi = isAnanya ? 0 : 15000; // Ananya has no EMI, Rajesh has 15000 car EMI
  const utilities = isAnanya ? 4000 : 8000;
  const groceries = isAnanya ? 8000 : 15000;
  const diningShopping = isAnanya ? 6000 : 12000;
  const misc = isAnanya ? 2000 : 5000;
  const sip = isAnanya ? 10000 : 5000; 

  for (let i = 23; i >= 0; i--) {
    const year = currentDate.getFullYear() - Math.floor((i + currentDate.getMonth()) / 12);
    let monthVal = currentDate.getMonth() - (i % 12);
    if (monthVal < 0) {
      monthVal += 12;
    }
    const formatMonth = String(monthVal + 1).padStart(2, "0");
    const dateStr = (day: number) => `${year}-${formatMonth}-${String(day).padStart(2, "0")}`;

    // Income (Salary credit on 1st)
    transactions.push({
      id: `tx_${userId}_salary_${year}_${formatMonth}`,
      userId,
      date: dateStr(1),
      description: isAnanya ? "SBI YONO - SALARY CREDIT / DESIGN CORP" : "SBI YONO - SALARY CREDIT / TECH CORP INDIA",
      amount: monthlySalary,
      category: "salary",
      type: "income"
    });

    // Rent on 3rd
    transactions.push({
      id: `tx_${userId}_rent_${year}_${formatMonth}`,
      userId,
      date: dateStr(3),
      description: "UPI PAY - HOUSE RENT TRANSFER TO OWNER",
      amount: rent,
      category: "rent",
      type: "expense"
    });

    // EMI on 5th
    if (emi > 0) {
      transactions.push({
        id: `tx_${userId}_car_loan_${year}_${formatMonth}`,
        userId,
        date: dateStr(5),
        description: "ACH DEBIT - SBI CAR LOAN EMI",
        amount: emi,
        category: "emi",
        type: "expense"
      });
    }

    // Utilities on 10th
    transactions.push({
      id: `tx_${userId}_utilities_${year}_${formatMonth}`,
      userId,
      date: dateStr(10),
      description: "BILLPAY - ELECTRICITY & BROADBAND SERVICES",
      amount: utilities,
      category: "utilities",
      type: "expense"
    });

    // Groceries (split in 2)
    transactions.push({
      id: `tx_${userId}_groceries_1_${year}_${formatMonth}`,
      userId,
      date: dateStr(7),
      description: "POS - SMART BAZAAR GROCERIES",
      amount: groceries / 2,
      category: "groceries",
      type: "expense"
    });
    transactions.push({
      id: `tx_${userId}_groceries_2_${year}_${formatMonth}`,
      userId,
      date: dateStr(21),
      description: "UPI - LOCAL FRESH MART",
      amount: groceries / 2,
      category: "groceries",
      type: "expense"
    });

    // Dining & Shopping (split in 2)
    transactions.push({
      id: `tx_${userId}_dining_${year}_${formatMonth}`,
      userId,
      date: dateStr(15),
      description: "UPI - ZOMATO RESTAURANT PAY",
      amount: diningShopping / 2,
      category: "dining_shopping",
      type: "expense"
    });
    transactions.push({
      id: `tx_${userId}_shopping_${year}_${formatMonth}`,
      userId,
      date: dateStr(25),
      description: "POS - LIFESTYLE APPARELS",
      amount: diningShopping / 2,
      category: "dining_shopping",
      type: "expense"
    });

    // Miscellaneous
    transactions.push({
      id: `tx_${userId}_misc_${year}_${formatMonth}`,
      userId,
      date: dateStr(28),
      description: "UPI - CAB SERVICE CHARGES",
      amount: misc,
      category: "miscellaneous",
      type: "expense"
    });

    // SIP
    transactions.push({
      id: `tx_${userId}_existing_sip_${year}_${formatMonth}`,
      userId,
      date: dateStr(8),
      description: "ACH DEBIT - SBI BLUECHIP SIP INVESTMENT",
      amount: sip,
      category: "investment",
      type: "expense"
    });
  }
  return transactions;
}

export function generateSeedData(): DbSchema {
  const currentDate = new Date();
  
  // 1. Users Setup
  const userRajesh: User = {
    id: "user_rajesh",
    name: "Rajesh Kumar",
    email: "rajesh.kumar@yono.sbi",
    role: "customer",
    creditScore: 780,
    savingsBalance: 620000
  };

  const userAnanya: User = {
    id: "user_ananya",
    name: "Ananya Sharma",
    email: "ananya.sharma@yono.sbi",
    role: "customer",
    creditScore: 680, // Prime is >=750; Ananya is building credit
    savingsBalance: 350000
  };

  // 2. Goals Setup
  const goals: Goal[] = [
    // Rajesh goals
    {
      id: "goal_home_rajesh",
      userId: "user_rajesh",
      title: "Buy 2BHK Flat in Pune",
      targetAmount: 6000000,
      timeframeMonths: 60,
      category: "home",
      status: "active",
      currentAmount: 900000 // ₹9 Lakhs saved
    },
    {
      id: "goal_retirement_rajesh",
      userId: "user_rajesh",
      title: "Retirement Corpus",
      targetAmount: 20000000,
      timeframeMonths: 240,
      category: "retirement",
      status: "active",
      currentAmount: 150000
    },
    // Ananya goals
    {
      id: "goal_car_ananya",
      userId: "user_ananya",
      title: "Buy SUV Car",
      targetAmount: 1200000, // ₹12 Lakhs
      timeframeMonths: 24,
      category: "wealth",
      status: "active",
      currentAmount: 300000
    },
    {
      id: "goal_retirement_ananya",
      userId: "user_ananya",
      title: "Retirement Fund",
      targetAmount: 10000000,
      timeframeMonths: 180,
      category: "retirement",
      status: "active",
      currentAmount: 100000
    }
  ];

  // 3. Transactions Generator
  const transactions: Transaction[] = [
    ...generateUserTransactions("user_rajesh", false),
    ...generateUserTransactions("user_ananya", true)
  ];

  // 4. Financial Twin Setup
  const twinRajesh: FinancialTwin = {
    userId: "user_rajesh",
    averageIncome: 150000,
    averageExpenses: 85000,
    savingsRate: 43.3,
    emergencyFundMonths: Math.round((620000 / 85000) * 100) / 100, // 7.29 months
    debtToIncome: 10, // EMI 15000 / 150000
    financialHealthScore: 88,
    lastUpdated: currentDate.toISOString().split("T")[0]
  };

  const twinAnanya: FinancialTwin = {
    userId: "user_ananya",
    averageIncome: 80000,
    averageExpenses: 45000,
    savingsRate: 43.8,
    emergencyFundMonths: Math.round((350000 / 45000) * 100) / 100, // 7.78 months
    debtToIncome: 0,
    financialHealthScore: 78, // Slightly lower due to credit score 680
    lastUpdated: currentDate.toISOString().split("T")[0]
  };

  return {
    users: [userRajesh, userAnanya],
    financialTwin: [twinRajesh, twinAnanya],
    goals,
    transactions,
    recommendations: [], // Evaluated dynamically at runtime
    approvals: [],
    memoryLayer: []
  };
}
