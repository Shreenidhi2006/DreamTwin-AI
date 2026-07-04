/**
 * SBI Rates Registry
 * Seeded financial rates verified for the SBI Hackathon (Global Fintech Fest 2026).
 * All rates include a manual verification flag.
 *
 * Compliance Note: The PMAY CLSS interest subsidy expired in March 2024.
 * PMAY 2.0 is represented here with no active subsidy benefits.
 */

export interface RateItem {
  value: number; // percentage (e.g. 8.5 for 8.5%) or absolute amount (e.g. 436 for premium)
  lastUpdated: string;
  source: string;
  needsVerification: boolean;
  notes?: string;
}

export interface SbiRates {
  homeLoanDefault: RateItem;
  fdOneYear: RateItem;
  fdThreeYear: RateItem;
  fdFiveYear: RateItem;
  sipEquityLargeCap: RateItem;
  sipEquityMidCap: RateItem;
  ppf: RateItem;
  npsAverage: RateItem;
  pmjjbyPremium: RateItem;
  pmsbyPremium: RateItem;
  pmjjbyCover: RateItem;
  pmsbyCover: RateItem;
  pmayStatus: {
    name: string;
    hasSubsidy: boolean;
    notes: string;
    lastUpdated: string;
    needsVerification: boolean;
  };
}

export const sbiRates: SbiRates = {
  homeLoanDefault: {
    value: 8.50, // 8.50% p.a.
    lastUpdated: "2026-07-01",
    source: "SBI official website - MCLR/EBLR linked home loans",
    needsVerification: false,
    notes: "Applies to salaried individuals; depends on credit score >= 750"
  },
  fdOneYear: {
    value: 6.80, // 6.80% p.a.
    lastUpdated: "2026-06-15",
    source: "SBI Interest Rates on Domestic Term Deposits",
    needsVerification: false,
  },
  fdThreeYear: {
    value: 6.75, // 6.75% p.a.
    lastUpdated: "2026-06-15",
    source: "SBI Interest Rates on Domestic Term Deposits",
    needsVerification: false,
  },
  fdFiveYear: {
    value: 6.50, // 6.50% p.a. (Tax Saving Deposit)
    lastUpdated: "2026-06-15",
    source: "SBI Interest Rates on Domestic Term Deposits",
    needsVerification: false,
  },
  sipEquityLargeCap: {
    value: 12.50, // 12.5% projected p.a. (Conservative historical benchmark)
    lastUpdated: "2026-07-01",
    source: "SBI Bluechip Fund 5-Year Historical Performance",
    needsVerification: true,
    notes: "Benchmarked against Nifty 50 TRI; equity investments carry market risks"
  },
  sipEquityMidCap: {
    value: 14.00, // 14% projected p.a.
    lastUpdated: "2026-07-01",
    source: "SBI Magnum Midcap Fund Historical Performance",
    needsVerification: true,
    notes: "Equity investments carry higher volatility; recommended for long timeframe"
  },
  ppf: {
    value: 7.10, // 7.1% p.a.
    lastUpdated: "2026-07-01",
    source: "Ministry of Finance, Government of India notification",
    needsVerification: false,
    notes: "Quarterly compounded interest, fully tax-free under Sec 80C"
  },
  npsAverage: {
    value: 10.20, // 10.2% p.a.
    lastUpdated: "2026-07-01",
    source: "NPS Trust historical average returns for Scheme E (Equity)",
    needsVerification: true,
  },
  pmjjbyPremium: {
    value: 436.00, // ₹436/year
    lastUpdated: "2026-05-01",
    source: "Pradhan Mantri Jeevan Jyoti Bima Yojana scheme guidelines",
    needsVerification: false,
    notes: "Auto-debit from savings account annually between 25th-31st May"
  },
  pmjjbyCover: {
    value: 200000.00, // ₹2 Lakhs life cover
    lastUpdated: "2026-05-01",
    source: "PMJJBY Rules",
    needsVerification: false,
  },
  pmsbyPremium: {
    value: 20.00, // ₹20/year
    lastUpdated: "2026-05-01",
    source: "Pradhan Mantri Suraksha Bima Yojana scheme guidelines",
    needsVerification: false,
    notes: "Accident insurance coverage auto-debit"
  },
  pmsbyCover: {
    value: 200000.00, // ₹2 Lakhs accidental death/disability cover
    lastUpdated: "2026-05-01",
    source: "PMSBY Rules",
    needsVerification: false,
  },
  pmayStatus: {
    name: "PMAY Urban 2.0",
    hasSubsidy: false,
    lastUpdated: "2026-07-01",
    needsVerification: false,
    notes: "PMAY CLSS interest subsidy ended in March 2024. PMAY 2.0 carries no active interest subsidy component for general bank credit."
  }
};
