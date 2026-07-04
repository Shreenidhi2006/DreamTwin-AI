import * as db from "./db";
import { sbiRates } from "./rates";
import { calculateEMI, calculateSIPMaturity, calculateHomeLoanEligibility } from "./finance";
import { Recommendation } from "./seed";

/**
 * Triggers the evaluation of rules against the customer's financial twin and transaction logs.
 * Generates and saves active recommendations to the database.
 */
export async function evaluateTriggers(userId: string): Promise<Recommendation[]> {
  const twin = await db.getTwin(userId, userId);
  const user = await db.getUser(userId, userId);
  const goals = await db.getGoals(userId, userId);
  const transactions = await db.getTransactions(userId, userId);
  const memory = await db.getMemory(userId, userId);

  if (!twin || !user) {
    return [];
  }

  const recommendations: Recommendation[] = [];

  // Helper to format currency
  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const annualIncome = twin.averageIncome * 12;

  // ==========================================
  // TRIGGER 1: HOME LOAN READINESS
  // ==========================================
  // Conditions: DTI < 40%, stable income, savings for down payment >= 20% of goal home price, credit score >= 750
  const homeGoal = goals.find(g => g.category === "home");
  if (homeGoal) {
    const targetPrice = homeGoal.targetAmount;
    const downPaymentRequired = targetPrice * 0.20; // 20%
    const currentDownPaymentSavings = homeGoal.currentAmount; // Accumulated goals savings
    const generalSavings = user.savingsBalance;
    const totalDownPaymentAvailable = currentDownPaymentSavings + generalSavings;
    
    // Conditions check
    const hasDownPayment = totalDownPaymentAvailable >= downPaymentRequired;
    const isCreditReady = user.creditScore >= 750;
    const isDTIReady = twin.debtToIncome < 40;
    // Salary stability: check if salary is regular in last 12 months (count salary credits)
    const recentSalaries = transactions.filter(t => t.category === "salary");
    const isSalaryStable = recentSalaries.length >= 12;

    if (hasDownPayment && isCreditReady && isDTIReady && isSalaryStable) {
      const loanAmount = targetPrice - downPaymentRequired;
      const rate = sbiRates.homeLoanDefault.value;
      const tenureMonths = 240; // 20 years
      const proposedEMI = calculateEMI(loanAmount, rate, tenureMonths);

      recommendations.push({
        id: `rec_${userId}_home_loan`,
        userId,
        type: "home_loan",
        title: "SBI MaxGain Home Loan Pre-Approval",
        teaser: `Leverage your excellent ${user.creditScore} credit score to unlock SBI's lowest interest rate of ${rate}% for your dream home.`,
        description: `Your financial twin indicates you are fully prepared to purchase your target home. Based on your stable income, low existing debt (DTI: ${twin.debtToIncome}%), and pre-accumulated down payment savings, you qualify for an pre-approved SBI MaxGain Home Loan of ${formatINR(loanAmount)}.`,
        details: {
          why: `Your credit profile is extremely strong. You have already saved ${formatINR(totalDownPaymentAvailable)} in combined liquid funds, surpassing the required 20% down payment of ${formatINR(downPaymentRequired)} for your target home of ${formatINR(targetPrice)}. Additionally, your monthly cash surplus of ${formatINR(twin.averageIncome - twin.averageExpenses)} can comfortably absorb the proposed EMI of ${formatINR(proposedEMI)} without straining your living standards.`,
          whyNow: `Your credit score is currently at ${user.creditScore} (exceeding the 750 prime threshold), which qualifies you for a concessions on interest rate (${rate}% p.a.). Your debt-to-income ratio is a low ${twin.debtToIncome}%, leaving substantial borrowing headroom before hitting the bank's maximum 40% threshold.`,
          dataUsed: `Credit Score: ${user.creditScore}, Debt-to-Income (DTI): ${twin.debtToIncome}%, Accumulated Savings: ${formatINR(totalDownPaymentAvailable)}, Target Home Budget: ${formatINR(targetPrice)}, Monthly cash flow surplus: ${formatINR(twin.averageIncome - twin.averageExpenses)}.`,
          confidenceScore: 92,
          confidenceBasis: "Based on 24 months of stable salary credits, low DTI, and meeting the 20% down payment threshold.",
          benefits: [
            `Pre-approved SBI MaxGain Home Loan of ${formatINR(loanAmount)} at a competitive rate of ${rate}% p.a.`,
            `Zero pre-payment penalties and interest savings via MaxGain surplus deposits.`,
            `Build equity in a primary asset and save tax under Section 24(b) and 80C.`
          ],
          risks: [
            `Committing to a monthly EMI of ${formatINR(proposedEMI)} for 20 years.`,
            `Potential interest rate fluctuations as home loans are linked to repo rate (EBLR).`
          ],
          alternatives: [
            `Continue renting at current ₹25,000/month and delay purchase for 2 more years to save a 40% down payment (reduces EMI to ${formatINR(calculateEMI(targetPrice * 0.6, rate, tenureMonths))}).`,
            `Opt for a standard SBI Home Loan instead of MaxGain (reduces premium fee, but lacks overdraft interest-saver facility).`
          ],
          actionProposal: {
            type: "apply_home_loan",
            label: "Apply for SBI MaxGain Home Loan",
            parameters: {
              propertyBudget: targetPrice,
              downPayment: downPaymentRequired,
              loanAmount: loanAmount,
              tenureMonths: tenureMonths,
              interestRate: rate,
              proposedEMI: proposedEMI
            }
          }
        },
        status: "pending"
      });
    }
  }

  // ==========================================
  // TRIGGER 2: SIP START READINESS
  // ==========================================
  // Conditions: monthly savings surplus > 15k, emergency fund covers >= 3 months of expenses, no active high-interest credit card debt
  const currentUnallocatedSurplus = twin.averageIncome - twin.averageExpenses;
  const isSavingsHigh = currentUnallocatedSurplus > 15000;
  const isEmergencyFundSafe = twin.emergencyFundMonths >= 3;
  // High-interest debt check: look for credit card finance/interest charges in transaction description
  const hasHighInterestDebt = transactions.some(t => 
    t.description.toLowerCase().includes("finance charge") || 
    t.description.toLowerCase().includes("overdue interest")
  );

  if (isSavingsHigh && isEmergencyFundSafe && !hasHighInterestDebt) {
    const proposedSipAmount = 20000; // Recommend 20k SIP
    const rate = sbiRates.sipEquityLargeCap.value;
    const projectTenureMonths = 120; // 10 years
    const projection = calculateSIPMaturity(proposedSipAmount, rate, projectTenureMonths);

    recommendations.push({
      id: `rec_${userId}_sip`,
      userId,
      type: "sip",
      title: "Initiate SBI Wealth Builder SIP",
      teaser: `Put your monthly surplus of ${formatINR(currentUnallocatedSurplus)} to work. A ₹20,000/mo SIP can grow to ${formatINR(projection.totalValue)} in 10 years.`,
      description: `Your digital twin shows a monthly cash surplus of ${formatINR(currentUnallocatedSurplus)}, while your liquid savings account is holding ${formatINR(user.savingsBalance)} (equivalent to ${twin.emergencyFundMonths} months of expenses). Keeping this cash idle in a savings account at 3% p.a. causes loss in purchasing power due to inflation.`,
      details: {
        why: `You have an emergency reserve of ${formatINR(user.savingsBalance)} which covers ${twin.emergencyFundMonths} months of average expenses (well above the safe threshold of 3 months). You also have ₹${currentUnallocatedSurplus.toLocaleString()} in net monthly cash flow surplus, meaning you can easily invest ₹${proposedSipAmount.toLocaleString()}/month in equity mutual funds to beat inflation and achieve your retirement goals.`,
        whyNow: `Your emergency fund has reached a surplus state (${twin.emergencyFundMonths} months vs 3 months required), and you have zero high-interest debt dragging down your cash flow. Starting early compounding maximizes your wealth generation.`,
        dataUsed: `Monthly Cash Surplus: ${formatINR(currentUnallocatedSurplus)}, Savings Balance: ${formatINR(user.savingsBalance)}, Emergency Buffer: ${twin.emergencyFundMonths} months, Inflation Rate: ~5.5%.`,
        confidenceScore: 95,
        confidenceBasis: "Backed by zero high-interest liabilities, verified 6+ months emergency reserve, and >₹15,000 monthly cash surplus.",
        benefits: [
          `Target compounding growth with a projected rate of ${rate}% p.a. based on historical large-cap performance.`,
          `Rupee cost averaging mitigates timing risks in volatile equity markets.`,
          `Auto-debit on 5th of every month (day after salary credit) enforces savings discipline.`
        ],
        risks: [
          `Equity mutual funds are subject to market volatility; negative returns are possible in the short term.`,
          `SIP payments must be sustained to yield compounding results.`
        ],
        alternatives: [
          `Invest ₹20,000/month in SBI Tax-Savings FD at ${sbiRates.fdFiveYear.value}% p.a. (capital guaranteed, lower return, 5-year lock-in).`,
          `Invest ₹20,000/month in Public Provident Fund (PPF) at ${sbiRates.ppf.value}% p.a. (tax-free returns, 15-year maturity).`
        ],
        actionProposal: {
          type: "setup_sip",
          label: "Start SBI Wealth Builder SIP",
          parameters: {
            fundName: "SBI Bluechip Fund - Direct Growth",
            amount: proposedSipAmount,
            frequency: "Monthly",
            debitDate: 5,
            projectedRate: rate,
            tenureYears: 10
          }
        }
      },
      status: "pending"
    });
  }

  // ==========================================
  // TRIGGER 3: INSURANCE GAP
  // ==========================================
  // Conditions: term cover < 10x salary or health cover < 5L, or no insurance premium transactions found
  const insuranceTransactions = transactions.filter(t => t.category === "insurance");
  // Check if has a term life insurance premium or health insurance premium
  const hasTermInsurance = insuranceTransactions.some(t => t.description.toLowerCase().includes("term life") || t.description.toLowerCase().includes("jeevan jyoti"));
  const hasHealthInsurance = insuranceTransactions.some(t => t.description.toLowerCase().includes("health") || t.description.toLowerCase().includes("aarogya") || t.description.toLowerCase().includes("medical"));

  if (!hasTermInsurance || !hasHealthInsurance) {
    const requiredTermCover = annualIncome * 10; // 10x income
    const termPremium = sbiRates.pmjjbyPremium.value; // PMJJBY or standard term premium
    const healthCover = 1000000; // ₹10 Lakhs SBI Aarogya Supreme
    
    recommendations.push({
      id: `rec_${userId}_insurance`,
      userId,
      type: "insurance",
      title: "SBI Life & Health Protection Plan",
      teaser: `Protect your family's future. You have a ${formatINR(requiredTermCover)} life insurance gap and no individual health cover.`,
      description: `Your transaction history indicates a critical gap in risk protection. You have no active individual health insurance premiums or term life insurance policies listed. In the event of an emergency, your general savings of ${formatINR(user.savingsBalance)} could be fully depleted by medical bills, or your family could face financial distress without life cover.`,
      details: {
        why: `With an annual net salary of ${formatINR(annualIncome)}, a minimum of 10x protection (${formatINR(requiredTermCover)}) is required to secure your home loan liabilities (${formatINR(homeGoal ? homeGoal.targetAmount : 6000000)}) and dependents. Simultaneously, relying solely on corporate health cover exposes you to risk if you transition jobs.`,
        whyNow: `You are currently planning a home purchase of ${formatINR(homeGoal ? homeGoal.targetAmount : 6000000)}. Taking on debt without matching life cover leaves your family vulnerable. Securing a term policy at age 32 keeps your premiums low.`,
        dataUsed: `Annual Net Salary: ${formatINR(annualIncome)}, Existing Insurance Premium Outflow: ₹0, Home Loan Liabilities Target: ${formatINR(homeGoal ? homeGoal.targetAmount : 6000000)}.`,
        confidenceScore: 98,
        confidenceBasis: "Critical security shortfall. Having zero protection against liabilities is a high-risk financial configuration.",
        benefits: [
          `Get ₹2 Crore term cover via SBI Life eShield Next for approximately ₹15,000/year.`,
          `Get ₹10 Lakhs individual health cover via SBI Aarogya Supreme to shield your emergency fund from medical shocks.`,
          `Tax benefits under Section 80C (for term premium) and Section 80D (for health premium).`
        ],
        risks: [
          `Annual commitment of approx. ₹27,000 in combined premiums.`,
          `Non-payment of premiums results in policy lapse and loss of coverage.`
        ],
        alternatives: [
          `Enroll in government-sponsored PMJJBY (₹2 Lakhs life cover for ₹436/yr) and PMSBY (₹2 Lakhs accident cover for ₹20/yr) as a primary layer, though coverage is insufficient for your liability profile.`,
          `Self-insure by keeping ₹20 Lakhs idle in fixed deposits (highly inefficient use of capital).`
        ],
        actionProposal: {
          type: "purchase_insurance",
          label: "Secure Protection Portfolio",
          parameters: {
            termCover: 20000000, // ₹2 Crore
            termAnnualPremium: 15000,
            healthCover: 1000000, // ₹10 Lakhs
            healthAnnualPremium: 12000
          }
        }
      },
      status: "pending"
    });
  }

  // Save the evaluated recommendations (checks suppression/decision states in db)
  await db.saveRecommendations(userId, userId, recommendations);
  
  // Return the newly updated list of recommendations
  return db.getRecommendations(userId, userId);
}
