/**
 * FinWise AI — Validation Rules Module
 * Centralizes business rule constants and input validators for financial features.
 * Rules: Income ≥ ₹25,000 | Credit ≥ 650 | EMI ratio < 50% | Age 21–60
 */
(function (global) {
  'use strict';

  /** Minimum monthly income in INR */
  const MIN_INCOME = 25000;

  /** Minimum credit score for loan eligibility */
  const MIN_CREDIT_SCORE = 650;

  /** Maximum EMI-to-income ratio (50%) */
  const MAX_EMI_RATIO = 0.5;

  /** Applicant age bounds */
  const MIN_AGE = 21;
  const MAX_AGE = 60;

  /** Valid credit score range */
  const CREDIT_SCORE_MIN = 300;
  const CREDIT_SCORE_MAX = 900;

  /**
   * Credit score bands used for rating classification.
   * Keys map to snake_case band identifiers; values are [min, max] inclusive.
   */
  const CREDIT_BANDS = {
    poor: [300, 579],
    fair: [580, 669],
    good: [670, 739],
    very_good: [740, 799],
    excellent: [800, 900],
  };

  /**
   * Human-readable labels for each credit band.
   */
  const CREDIT_BAND_LABELS = {
    poor: 'Poor',
    fair: 'Fair',
    good: 'Good',
    very_good: 'Very Good',
    excellent: 'Excellent',
  };

  /**
   * Validate applicant age (21–60 years).
   * @param {number} age
   * @returns {{ valid: boolean, message: string }}
   */
  function validateAge(age) {
    const value = Number(age);
    if (!Number.isFinite(value) || value < MIN_AGE) {
      return { valid: false, message: `Minimum age is ${MIN_AGE} years` };
    }
    if (value > MAX_AGE) {
      return { valid: false, message: `Maximum age is ${MAX_AGE} years` };
    }
    return { valid: true, message: '' };
  }

  /**
   * Validate minimum monthly income requirement.
   * @param {number} income
   * @returns {{ valid: boolean, message: string }}
   */
  function validateIncome(income) {
    const value = Number(income);
    if (!Number.isFinite(value) || value < MIN_INCOME) {
      return {
        valid: false,
        message: `Minimum income required is ₹${MIN_INCOME.toLocaleString('en-IN')}`,
      };
    }
    return { valid: true, message: '' };
  }

  /**
   * Validate credit score is within the 300–900 range.
   * @param {number} score
   * @returns {{ valid: boolean, message: string }}
   */
  function validateCreditScore(score) {
    const value = Number(score);
    if (!Number.isFinite(value) || value < CREDIT_SCORE_MIN || value > CREDIT_SCORE_MAX) {
      return { valid: false, message: 'Credit score must be between 300 and 900' };
    }
    return { valid: true, message: '' };
  }

  /**
   * Check whether credit score meets the loan eligibility threshold (≥ 650).
   * @param {number} score
   * @returns {{ valid: boolean, message: string }}
   */
  function validateCreditEligibility(score) {
    const rangeCheck = validateCreditScore(score);
    if (!rangeCheck.valid) {
      return rangeCheck;
    }
    if (Number(score) < MIN_CREDIT_SCORE) {
      return {
        valid: false,
        message: `Credit score must be at least ${MIN_CREDIT_SCORE}`,
      };
    }
    return { valid: true, message: '' };
  }

  /**
   * Validate loan principal amount.
   * @param {number} amount
   * @returns {{ valid: boolean, message: string }}
   */
  function validateLoanAmount(amount) {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      return { valid: false, message: 'Loan amount must be greater than zero' };
    }
    return { valid: true, message: '' };
  }

  /**
   * Validate loan tenure in months.
   * @param {number} tenureMonths
   * @returns {{ valid: boolean, message: string }}
   */
  function validateTenure(tenureMonths) {
    const value = Number(tenureMonths);
    if (!Number.isFinite(value) || value <= 0 || !Number.isInteger(value)) {
      return { valid: false, message: 'Tenure must be a positive whole number of months' };
    }
    return { valid: true, message: '' };
  }

  /**
   * Validate annual interest rate (0–30% reasonable range).
   * @param {number} rate
   * @returns {{ valid: boolean, message: string }}
   */
  function validateInterestRate(rate) {
    const value = Number(rate);
    if (!Number.isFinite(value) || value < 0 || value > 30) {
      return { valid: false, message: 'Interest rate must be between 0% and 30%' };
    }
    return { valid: true, message: '' };
  }

  /**
   * Validate EMI-to-income ratio against the 50% business rule.
   * @param {number} emiRatio - Decimal ratio (e.g. 0.42 for 42%)
   * @returns {{ valid: boolean, message: string }}
   */
  function validateEmiRatio(emiRatio) {
    const value = Number(emiRatio);
    if (!Number.isFinite(value) || value >= MAX_EMI_RATIO) {
      const pct = (MAX_EMI_RATIO * 100).toFixed(0);
      const actual = (value * 100).toFixed(1);
      return {
        valid: false,
        message: `EMI-to-income ratio ${actual}% exceeds ${pct}% limit`,
      };
    }
    return { valid: true, message: '' };
  }

  /**
   * Run all loan eligibility field validators and collect failures.
   * @param {Object} input
   * @param {number} input.income
   * @param {number} input.creditScore
   * @param {number} input.age
   * @param {number} input.loanAmount
   * @param {number} input.tenureMonths
   * @param {number} input.interestRate
   * @returns {{ valid: boolean, errors: string[] }}
   */
  function validateLoanInputs(input = {}) {
    const checks = [
      validateAge(input.age),
      validateIncome(input.income),
      validateCreditScore(input.creditScore),
      validateLoanAmount(input.loanAmount),
      validateTenure(input.tenureMonths),
      validateInterestRate(input.interestRate),
    ];

    const errors = checks.filter((c) => !c.valid).map((c) => c.message);
    return { valid: errors.length === 0, errors };
  }

  /**
   * Resolve the credit band key for a given score.
   * @param {number} score
   * @returns {string|null}
   */
  function getCreditBandKey(score) {
    const value = Number(score);
    for (const [band, [min, max]] of Object.entries(CREDIT_BANDS)) {
      if (value >= min && value <= max) {
        return band;
      }
    }
    return null;
  }

  global.ValidationRules = {
    MIN_INCOME,
    MIN_CREDIT_SCORE,
    MAX_EMI_RATIO,
    MIN_AGE,
    MAX_AGE,
    CREDIT_SCORE_MIN,
    CREDIT_SCORE_MAX,
    CREDIT_BANDS,
    CREDIT_BAND_LABELS,
    validateAge,
    validateIncome,
    validateCreditScore,
    validateCreditEligibility,
    validateLoanAmount,
    validateTenure,
    validateInterestRate,
    validateEmiRatio,
    validateLoanInputs,
    getCreditBandKey,
  };
})(typeof window !== 'undefined' ? window : globalThis);
