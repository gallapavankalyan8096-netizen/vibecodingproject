/**
 * FinWise AI — Financial Engine
 * Core calculation module: EMI, amortization, credit rating, and loan eligibility.
 * Depends on: validation-rules.js (window.ValidationRules)
 */
(function (global) {
  'use strict';

  const VR = global.ValidationRules;

  if (!VR) {
    throw new Error('FinancialEngine requires ValidationRules to be loaded first.');
  }

  /**
   * Format a number as Indian Rupees.
   * @param {number} value
   * @returns {string}
   */
  function formatCurrency(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return '₹0';
    }
    return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  /**
   * Format a percentage value for display.
   * @param {number} value - Percentage (e.g. 42.5 for 42.5%)
   * @returns {string}
   */
  function formatPercent(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return '0%';
    }
    return `${num.toFixed(1)}%`;
  }

  /**
   * Classify credit score into a rating band with risk metadata.
   * @param {number} score
   * @returns {{ rating: string, band: string, risk_level: string, min: number, max: number }}
   */
  function getCreditRating(score) {
    const bandKey = VR.getCreditBandKey(score);

    if (!bandKey) {
      return {
        rating: 'Unknown',
        band: 'unknown',
        risk_level: 'high',
        min: 0,
        max: 0,
      };
    }

    const riskLevel =
      bandKey === 'poor' || bandKey === 'fair'
        ? 'high'
        : bandKey === 'good'
          ? 'medium'
          : 'low';

    return {
      rating: VR.CREDIT_BAND_LABELS[bandKey],
      band: bandKey,
      risk_level: riskLevel,
      min: VR.CREDIT_BANDS[bandKey][0],
      max: VR.CREDIT_BANDS[bandKey][1],
    };
  }

  /**
   * Compute risk meter percentage (0–100) from credit score.
   * Maps 300 → 0% and 900 → 100%.
   * @param {number} score
   * @returns {number}
   */
  function calculateRiskMeter(score) {
    const value = Number(score);
    const clamped = Math.max(VR.CREDIT_SCORE_MIN, Math.min(VR.CREDIT_SCORE_MAX, value));
    const meter = ((clamped - VR.CREDIT_SCORE_MIN) / (VR.CREDIT_SCORE_MAX - VR.CREDIT_SCORE_MIN)) * 100;
    return Math.round(meter * 10) / 10;
  }

  /**
   * Return actionable credit improvement suggestions based on rating band.
   * @param {number} score
   * @returns {string[]}
   */
  function getCreditSuggestions(score) {
    const rating = getCreditRating(score);
    const base = [
      'Pay all bills on time every month',
      'Keep credit utilization below 30%',
      'Avoid applying for multiple loans simultaneously',
    ];

    if (rating.band === 'poor' || rating.band === 'fair') {
      return [
        ...base,
        'Clear outstanding dues and overdue accounts',
        'Consider a secured credit card to rebuild history',
        'Review your credit report for errors and dispute inaccuracies',
      ];
    }

    if (rating.band === 'good') {
      return [
        ...base,
        'Maintain low balances on revolving credit',
        'Diversify credit mix with a long-term loan if needed',
      ];
    }

    return [
      ...base,
      'Continue excellent payment history',
      'Negotiate better interest rates with lenders',
      'Explore premium financial products for high-score customers',
    ];
  }

  /**
   * Calculate EMI using standard reducing-balance formula.
   * EMI = P × r × (1+r)^n / ((1+r)^n − 1)
   * @param {number} principal - Loan amount
   * @param {number} annualRate - Annual interest rate (%)
   * @param {number} tenureMonths - Loan tenure in months
   * @returns {{ emi: number, total_payment: number, total_interest: number }}
   */
  function calculateEmi(principal, annualRate, tenureMonths) {
    const p = Number(principal);
    const rate = Number(annualRate);
    const n = Number(tenureMonths);

    if (n <= 0 || p <= 0) {
      return { emi: 0, total_payment: 0, total_interest: 0 };
    }

    const monthlyRate = rate / 12 / 100;
    let emi;

    if (monthlyRate === 0) {
      emi = p / n;
    } else {
      const factor = Math.pow(1 + monthlyRate, n);
      emi = (p * monthlyRate * factor) / (factor - 1);
    }

    const totalPayment = emi * n;
    const totalInterest = totalPayment - p;

    return {
      emi: round2(emi),
      total_payment: round2(totalPayment),
      total_interest: round2(totalInterest),
    };
  }

  /**
   * Generate month-by-month amortization schedule.
   * @param {number} principal
   * @param {number} annualRate
   * @param {number} tenureMonths
   * @returns {Array<{ month: number, emi: number, principal: number, interest: number, balance: number }>}
   */
  function buildAmortizationSchedule(principal, annualRate, tenureMonths) {
    const { emi } = calculateEmi(principal, annualRate, tenureMonths);
    const monthlyRate = Number(annualRate) / 12 / 100;
    let balance = Number(principal);
    const schedule = [];

    for (let month = 1; month <= tenureMonths; month += 1) {
      const interest = balance * monthlyRate;
      const principalPaid = emi - interest;
      balance = Math.max(0, balance - principalPaid);

      schedule.push({
        month,
        emi: round2(emi),
        principal: round2(principalPaid),
        interest: round2(interest),
        balance: round2(balance),
      });
    }

    return schedule;
  }

  /**
   * Evaluate loan eligibility against FinWise business rules.
   * @param {Object} params
   * @param {number} params.income - Monthly income
   * @param {number} params.creditScore
   * @param {number} params.age
   * @param {number} params.loanAmount
   * @param {number} params.tenureMonths
   * @param {number} params.interestRate
   * @param {number} [params.existingEmi=0] - Existing monthly EMI obligations
   * @returns {Object} Eligibility result
   */
  function checkLoanEligibility({
    income,
    creditScore,
    age,
    loanAmount,
    tenureMonths,
    interestRate,
    existingEmi = 0,
  }) {
    const reasons = [];
    let passed = true;

    const ageCheck = VR.validateAge(age);
    if (!ageCheck.valid) {
      passed = false;
      reasons.push(ageCheck.message);
    }

    const incomeCheck = VR.validateIncome(income);
    if (!incomeCheck.valid) {
      passed = false;
      reasons.push(incomeCheck.message);
    }

    const creditRangeCheck = VR.validateCreditScore(creditScore);
    if (!creditRangeCheck.valid) {
      passed = false;
      reasons.push(creditRangeCheck.message);
    } else if (Number(creditScore) < VR.MIN_CREDIT_SCORE) {
      passed = false;
      reasons.push(`Credit score must be at least ${VR.MIN_CREDIT_SCORE}`);
    }

    const emiData = calculateEmi(loanAmount, interestRate, tenureMonths);
    const newEmi = emiData.emi;
    const totalEmi = newEmi + Number(existingEmi || 0);
    const emiRatio = Number(income) > 0 ? totalEmi / Number(income) : 1;

    if (emiRatio >= VR.MAX_EMI_RATIO) {
      passed = false;
      const pct = (emiRatio * 100).toFixed(1);
      const limit = (VR.MAX_EMI_RATIO * 100).toFixed(0);
      reasons.push(`EMI-to-income ratio ${pct}% exceeds ${limit}% limit`);
    }

    const creditInfo = getCreditRating(creditScore);
    let riskLevel = 'high';

    if (passed && Number(creditScore) >= 750 && emiRatio < 0.35) {
      riskLevel = 'low';
    } else if (passed && Number(creditScore) >= 700) {
      riskLevel = 'medium';
    }

    let eligibilityScore = 0;
    if (Number(income) >= VR.MIN_INCOME) eligibilityScore += 25;
    if (Number(creditScore) >= VR.MIN_CREDIT_SCORE) eligibilityScore += 25;
    if (emiRatio < VR.MAX_EMI_RATIO) eligibilityScore += 25;
    if (Number(age) >= VR.MIN_AGE && Number(age) <= VR.MAX_AGE) eligibilityScore += 25;

    return {
      eligible: passed,
      eligibility_score: eligibilityScore,
      risk_level: riskLevel,
      emi: newEmi,
      emi_ratio: round2(emiRatio * 100),
      monthly_emi: newEmi,
      total_interest: emiData.total_interest,
      total_payment: emiData.total_payment,
      credit_rating: creditInfo.rating,
      reasons: reasons.length > 0 ? reasons : ['All eligibility criteria met'],
      recommendation: passed ? 'Approved' : 'Not Approved',
    };
  }

  /**
   * Full credit analysis payload for the Credit Score Analyzer.
   * @param {number} score
   * @returns {Object}
   */
  function analyzeCreditScore(score) {
    const rating = getCreditRating(score);
    const suggestions = getCreditSuggestions(score);
    const riskMeter = calculateRiskMeter(score);

    return {
      credit_score: Number(score),
      rating,
      risk_meter: riskMeter,
      suggestions,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Round to two decimal places.
   * @param {number} value
   * @returns {number}
   */
  function round2(value) {
    return Math.round(Number(value) * 100) / 100;
  }

  global.FinancialEngine = {
    formatCurrency,
    formatPercent,
    getCreditRating,
    calculateRiskMeter,
    getCreditSuggestions,
    calculateEmi,
    buildAmortizationSchedule,
    checkLoanEligibility,
    analyzeCreditScore,
  };
})(typeof window !== 'undefined' ? window : globalThis);
