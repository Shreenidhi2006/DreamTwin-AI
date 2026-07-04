/**
 * Financial Calculation Formulas
 * Pure, testable functions for core calculations (EMI, SIP, FD).
 */

/**
 * Calculates monthly EMI for a loan.
 * Formula: EMI = [P x r x (1+r)^n] / [((1+r)^n) - 1]
 * where:
 * P = principal loan amount
 * r = monthly interest rate (annual rate / 12 / 100)
 * n = loan tenure in months
 */
export function calculateEMI(principal: number, annualRate: number, tenureMonths: number): number {
  if (principal <= 0 || annualRate <= 0 || tenureMonths <= 0) return 0;
  const r = annualRate / 12 / 100;
  const n = tenureMonths;
  const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  return Math.round(emi * 100) / 100;
}

/**
 * Calculates SIP Future Value (Maturity Amount).
 * Formula: FV = P x [((1 + i)^n - 1) / i] x (1 + i)
 * where:
 * P = monthly investment amount
 * i = monthly interest rate (annual rate / 12 / 100)
 * n = number of monthly installments (tenure in months)
 */
export function calculateSIPMaturity(monthlyInvestment: number, annualRate: number, tenureMonths: number): {
  totalInvestment: number;
  estReturns: number;
  totalValue: number;
} {
  const P = monthlyInvestment;
  const i = annualRate / 12 / 100;
  const n = tenureMonths;

  if (P <= 0 || annualRate <= 0 || n <= 0) {
    return { totalInvestment: P * n, estReturns: 0, totalValue: P * n };
  }

  // Future Value of Annuity Due
  const totalValue = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
  const totalInvestment = P * n;
  const estReturns = Math.max(0, totalValue - totalInvestment);

  return {
    totalInvestment: Math.round(totalInvestment),
    estReturns: Math.round(estReturns),
    totalValue: Math.round(totalValue)
  };
}

/**
 * Calculates FD Maturity Amount (Quarterly Compounded).
 * Formula: A = P * (1 + r/4)^(4*t)
 * where:
 * P = principal amount
 * r = annual interest rate (annual rate / 100)
 * t = tenure in years (tenureMonths / 12)
 */
export function calculateFDMaturity(principal: number, annualRate: number, tenureMonths: number): {
  principal: number;
  interestEarned: number;
  totalValue: number;
} {
  const P = principal;
  const r = annualRate / 100;
  const t = tenureMonths / 12;

  if (P <= 0 || annualRate <= 0 || tenureMonths <= 0) {
    return { principal: P, interestEarned: 0, totalValue: P };
  }

  // Quarterly Compounding
  const n = 4; // 4 times a year
  const totalValue = P * Math.pow(1 + r / n, n * t);
  const interestEarned = Math.max(0, totalValue - P);

  return {
    principal: Math.round(P),
    interestEarned: Math.round(interestEarned),
    totalValue: Math.round(totalValue)
  };
}

/**
 * Proposes maximum home loan amount eligibility based on income and existing obligations.
 * Standard bank rule: Total EMI obligations should not exceed 40% of net monthly income (FOIR).
 */
export function calculateHomeLoanEligibility(netMonthlyIncome: number, existingEMI: number, rate: number, tenureYears: number = 20): {
  maxEligibleEMI: number;
  maxLoanAmount: number;
} {
  const maxFOIREMI = netMonthlyIncome * 0.40; // 40% threshold
  const maxEligibleEMI = Math.max(0, maxFOIREMI - existingEMI);
  
  if (maxEligibleEMI <= 0) {
    return { maxEligibleEMI: 0, maxLoanAmount: 0 };
  }

  // Back-calculate Principal from EMI
  // EMI = P * r * (1+r)^n / ((1+r)^n - 1) => P = EMI * ((1+r)^n - 1) / (r * (1+r)^n)
  const r = rate / 12 / 100;
  const n = tenureYears * 12;
  const maxLoanAmount = maxEligibleEMI * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n));

  return {
    maxEligibleEMI: Math.round(maxEligibleEMI),
    maxLoanAmount: Math.round(maxLoanAmount)
  };
}
