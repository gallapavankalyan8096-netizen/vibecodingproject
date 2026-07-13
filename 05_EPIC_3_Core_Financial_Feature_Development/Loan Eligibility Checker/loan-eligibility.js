/**
 * FinWise AI — Loan Eligibility Checker
 * Interactive UI module for evaluating loan eligibility against business rules.
 * Depends on: validation-rules.js, financial-engine.js
 */
(function (global) {
  'use strict';

  const FE = global.FinancialEngine;
  const VR = global.ValidationRules;

  if (!FE || !VR) {
    throw new Error('LoanEligibility requires FinancialEngine and ValidationRules.');
  }

  /** @type {HTMLElement|null} */
  let container = null;

  /**
   * Default form field values for demo / reset.
   */
  const DEFAULTS = {
    income: 50000,
    creditScore: 720,
    age: 32,
    loanAmount: 1500000,
    tenureMonths: 120,
    interestRate: 9.5,
    existingEmi: 0,
  };

  /**
   * Build the eligibility checker markup inside the container.
   */
  function renderForm() {
    if (!container) return;

    container.innerHTML = `
      <div class="le-checker">
        <header class="le-header">
          <h2 class="le-title">Loan Eligibility Checker</h2>
          <p class="le-subtitle">
            Rules: Income ≥ ₹25,000 · Credit ≥ 650 · EMI ratio &lt; 50% · Age 21–60
          </p>
        </header>

        <form class="le-form" id="le-form" novalidate>
          <div class="le-form-grid">
            <label class="le-field">
              <span class="le-label">Monthly Income (₹)</span>
              <input type="number" name="income" min="0" step="1000" value="${DEFAULTS.income}" required />
            </label>
            <label class="le-field">
              <span class="le-label">Credit Score</span>
              <input type="number" name="creditScore" min="300" max="900" value="${DEFAULTS.creditScore}" required />
            </label>
            <label class="le-field">
              <span class="le-label">Age (years)</span>
              <input type="number" name="age" min="18" max="70" value="${DEFAULTS.age}" required />
            </label>
            <label class="le-field">
              <span class="le-label">Loan Amount (₹)</span>
              <input type="number" name="loanAmount" min="10000" step="10000" value="${DEFAULTS.loanAmount}" required />
            </label>
            <label class="le-field">
              <span class="le-label">Tenure (months)</span>
              <input type="number" name="tenureMonths" min="6" max="360" value="${DEFAULTS.tenureMonths}" required />
            </label>
            <label class="le-field">
              <span class="le-label">Interest Rate (% p.a.)</span>
              <input type="number" name="interestRate" min="0" max="30" step="0.1" value="${DEFAULTS.interestRate}" required />
            </label>
            <label class="le-field le-field--full">
              <span class="le-label">Existing Monthly EMI (₹)</span>
              <input type="number" name="existingEmi" min="0" step="500" value="${DEFAULTS.existingEmi}" />
            </label>
          </div>

          <div class="le-actions">
            <button type="submit" class="le-btn le-btn--primary">Check Eligibility</button>
            <button type="button" class="le-btn le-btn--secondary" id="le-reset">Reset</button>
          </div>
        </form>

        <div class="le-results" id="le-results" aria-live="polite"></div>
      </div>
    `;

    const form = container.querySelector('#le-form');
    const resetBtn = container.querySelector('#le-reset');

    form.addEventListener('submit', handleSubmit);
    resetBtn.addEventListener('click', handleReset);
  }

  /**
   * Read numeric values from the form.
   * @param {HTMLFormElement} form
   * @returns {Object}
   */
  function readFormData(form) {
    const fd = new FormData(form);
    return {
      income: Number(fd.get('income')),
      creditScore: Number(fd.get('creditScore')),
      age: Number(fd.get('age')),
      loanAmount: Number(fd.get('loanAmount')),
      tenureMonths: Number(fd.get('tenureMonths')),
      interestRate: Number(fd.get('interestRate')),
      existingEmi: Number(fd.get('existingEmi')) || 0,
    };
  }

  /**
   * Handle form submission — validate inputs then evaluate eligibility.
   * @param {Event} event
   */
  function handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const input = readFormData(form);

    const validation = VR.validateLoanInputs({
      income: input.income,
      creditScore: input.creditScore,
      age: input.age,
      loanAmount: input.loanAmount,
      tenureMonths: input.tenureMonths,
      interestRate: input.interestRate,
    });

    if (!validation.valid) {
      renderError(validation.errors);
      return;
    }

    const result = FE.checkLoanEligibility({
      income: input.income,
      creditScore: input.creditScore,
      age: input.age,
      loanAmount: input.loanAmount,
      tenureMonths: input.tenureMonths,
      interestRate: input.interestRate,
      existingEmi: input.existingEmi,
    });

    renderResult(result, input);
  }

  /**
   * Reset form to default demo values and clear results.
   */
  function handleReset() {
    const form = container.querySelector('#le-form');
    if (!form) return;

    Object.entries(DEFAULTS).forEach(([name, value]) => {
      const field = form.elements[name];
      if (field) field.value = value;
    });

    const resultsEl = container.querySelector('#le-results');
    if (resultsEl) resultsEl.innerHTML = '';
  }

  /**
   * Render validation error messages.
   * @param {string[]} errors
   */
  function renderError(errors) {
    const resultsEl = container.querySelector('#le-results');
    if (!resultsEl) return;

    const list = errors.map((e) => `<li>${escapeHtml(e)}</li>`).join('');
    resultsEl.innerHTML = `
      <div class="le-card le-card--error">
        <h3 class="le-card__title">Validation Error</h3>
        <ul class="le-reasons">${list}</ul>
      </div>
    `;
  }

  /**
   * Render eligibility result card with metrics and risk badge.
   * @param {Object} result
   * @param {Object} input
   */
  function renderResult(result, input) {
    const resultsEl = container.querySelector('#le-results');
    if (!resultsEl) return;

    const statusClass = result.eligible ? 'le-card--approved' : 'le-card--rejected';
    const statusIcon = result.eligible ? '✓' : '✕';
    const riskClass = `le-risk-badge--${result.risk_level}`;

    const reasonsHtml = result.reasons
      .map((r) => `<li>${escapeHtml(r)}</li>`)
      .join('');

    resultsEl.innerHTML = `
      <div class="le-card ${statusClass}">
        <div class="le-card__header">
          <div class="le-card__status">
            <span class="le-status-icon">${statusIcon}</span>
            <h3 class="le-card__title">${escapeHtml(result.recommendation)}</h3>
          </div>
          <span class="le-risk-badge ${riskClass}">${capitalize(result.risk_level)} Risk</span>
        </div>

        <div class="le-metrics">
          <div class="le-metric">
            <span class="le-metric__label">Eligibility Score</span>
            <span class="le-metric__value">${result.eligibility_score}/100</span>
          </div>
          <div class="le-metric">
            <span class="le-metric__label">Monthly EMI</span>
            <span class="le-metric__value">${FE.formatCurrency(result.monthly_emi)}</span>
          </div>
          <div class="le-metric">
            <span class="le-metric__label">EMI Ratio</span>
            <span class="le-metric__value">${FE.formatPercent(result.emi_ratio)}</span>
          </div>
          <div class="le-metric">
            <span class="le-metric__label">Credit Rating</span>
            <span class="le-metric__value">${escapeHtml(result.credit_rating)}</span>
          </div>
          <div class="le-metric">
            <span class="le-metric__label">Total Interest</span>
            <span class="le-metric__value">${FE.formatCurrency(result.total_interest)}</span>
          </div>
          <div class="le-metric">
            <span class="le-metric__label">Total Payment</span>
            <span class="le-metric__value">${FE.formatCurrency(result.total_payment)}</span>
          </div>
        </div>

        <div class="le-score-bar">
          <div class="le-score-bar__fill" style="width: ${result.eligibility_score}%"></div>
        </div>

        <div class="le-reasons-section">
          <h4 class="le-reasons__heading">${result.eligible ? 'Summary' : 'Reasons'}</h4>
          <ul class="le-reasons">${reasonsHtml}</ul>
        </div>
      </div>
    `;
  }

  /**
   * Programmatic eligibility check (no UI).
   * @param {Object} input
   * @returns {Object}
   */
  function check(input) {
    return FE.checkLoanEligibility({
      income: input.income,
      creditScore: input.creditScore ?? input.credit_score,
      age: input.age,
      loanAmount: input.loanAmount ?? input.loan_amount,
      tenureMonths: input.tenureMonths ?? input.tenure_months,
      interestRate: input.interestRate ?? input.interest_rate,
      existingEmi: input.existingEmi ?? input.existing_emi ?? 0,
    });
  }

  /**
   * Initialize the module inside a DOM container.
   * @param {string|HTMLElement} target - CSS selector or element
   */
  function init(target) {
    container = typeof target === 'string' ? document.querySelector(target) : target;

    if (!container) {
      console.warn('LoanEligibility: container not found.');
      return;
    }

    renderForm();
  }

  /** Escape HTML to prevent XSS in dynamic content. */
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  /** Capitalize first letter. */
  function capitalize(str) {
    const s = String(str);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  global.LoanEligibility = { init, check, renderResult };
})(typeof window !== 'undefined' ? window : globalThis);
