/**
 * FinWise AI — EMI Calculator
 * Interactive EMI calculator with amortization schedule and Chart.js visualizations.
 * Depends on: validation-rules.js, financial-engine.js
 * Optional: Chart.js (https://www.chartjs.org/) loaded globally as window.Chart
 */
(function (global) {
  'use strict';

  const FE = global.FinancialEngine;
  const VR = global.ValidationRules;

  if (!FE || !VR) {
    throw new Error('EmiCalculator requires FinancialEngine and ValidationRules.');
  }

  /** @type {HTMLElement|null} */
  let container = null;

  /** @type {import('chart.js').Chart|null} */
  let breakdownChart = null;

  /** @type {import('chart.js').Chart|null} */
  let scheduleChart = null;

  const DEFAULTS = {
    principal: 1500000,
    annualRate: 9.5,
    tenureMonths: 120,
  };

  /**
   * Build EMI calculator UI.
   */
  function renderForm() {
    if (!container) return;

    container.innerHTML = `
      <div class="emi-calculator">
        <header class="emi-header">
          <h2 class="emi-title">EMI Calculator</h2>
          <p class="emi-subtitle">Standard reducing-balance EMI with amortization breakdown</p>
        </header>

        <form class="emi-form" id="emi-form" novalidate>
          <div class="emi-form-grid">
            <label class="emi-field">
              <span class="emi-label">Loan Amount (₹)</span>
              <input type="number" name="principal" min="10000" step="10000" value="${DEFAULTS.principal}" required />
            </label>
            <label class="emi-field">
              <span class="emi-label">Interest Rate (% p.a.)</span>
              <input type="number" name="annualRate" min="0" max="30" step="0.1" value="${DEFAULTS.annualRate}" required />
            </label>
            <label class="emi-field">
              <span class="emi-label">Tenure (months)</span>
              <input type="number" name="tenureMonths" min="6" max="360" value="${DEFAULTS.tenureMonths}" required />
            </label>
          </div>
          <div class="emi-actions">
            <button type="submit" class="emi-btn emi-btn--primary">Calculate EMI</button>
            <button type="button" class="emi-btn emi-btn--secondary" id="emi-reset">Reset</button>
          </div>
        </form>

        <div class="emi-results" id="emi-results" aria-live="polite"></div>
      </div>
    `;

    const form = container.querySelector('#emi-form');
    const resetBtn = container.querySelector('#emi-reset');

    form.addEventListener('submit', handleSubmit);
    resetBtn.addEventListener('click', handleReset);

    calculateAndRender(DEFAULTS);
  }

  /**
   * Read form values.
   * @param {HTMLFormElement} form
   * @returns {Object}
   */
  function readFormData(form) {
    const fd = new FormData(form);
    return {
      principal: Number(fd.get('principal')),
      annualRate: Number(fd.get('annualRate')),
      tenureMonths: Number(fd.get('tenureMonths')),
    };
  }

  /**
   * Handle form submit.
   * @param {Event} event
   */
  function handleSubmit(event) {
    event.preventDefault();
    const input = readFormData(event.target);
    const validation = validateEmiInputs(input);

    if (!validation.valid) {
      renderError(validation.errors);
      return;
    }

    calculateAndRender(input);
  }

  /**
   * Reset to defaults.
   */
  function handleReset() {
    const form = container.querySelector('#emi-form');
    if (!form) return;

    Object.entries(DEFAULTS).forEach(([name, value]) => {
      const field = form.elements[name];
      if (field) field.value = value;
    });

    calculateAndRender(DEFAULTS);
  }

  /**
   * Validate EMI calculator inputs.
   * @param {Object} input
   * @returns {{ valid: boolean, errors: string[] }}
   */
  function validateEmiInputs(input) {
    const checks = [
      VR.validateLoanAmount(input.principal),
      VR.validateInterestRate(input.annualRate),
      VR.validateTenure(input.tenureMonths),
    ];
    const errors = checks.filter((c) => !c.valid).map((c) => c.message);
    return { valid: errors.length === 0, errors };
  }

  /**
   * Programmatic EMI calculation.
   * @param {Object} input
   * @returns {Object}
   */
  function calculate(input) {
    const principal = input.principal ?? input.loan_amount ?? input.loanAmount;
    const annualRate = input.annualRate ?? input.interest_rate ?? input.interestRate;
    const tenureMonths = input.tenureMonths ?? input.tenure_months;

    const emiResult = FE.calculateEmi(principal, annualRate, tenureMonths);
    const schedule = FE.buildAmortizationSchedule(principal, annualRate, tenureMonths);

    return {
      ...emiResult,
      principal: Number(principal),
      annual_rate: Number(annualRate),
      tenure_months: Number(tenureMonths),
      schedule,
    };
  }

  /**
   * Calculate and render full result panel.
   * @param {Object} input
   */
  function calculateAndRender(input) {
    const result = calculate(input);
    renderResult(result);
  }

  /**
   * Render validation errors.
   * @param {string[]} errors
   */
  function renderError(errors) {
    const resultsEl = container.querySelector('#emi-results');
    if (!resultsEl) return;

    const list = errors.map((e) => `<li>${escapeHtml(e)}</li>`).join('');
    resultsEl.innerHTML = `
      <div class="emi-card emi-card--error">
        <h3>Validation Error</h3>
        <ul>${list}</ul>
      </div>
    `;
  }

  /**
   * Render EMI summary, charts, and amortization table.
   * @param {Object} result
   */
  function renderResult(result) {
    const resultsEl = container.querySelector('#emi-results');
    if (!resultsEl) return;

    destroyCharts();

    const interestPct = result.total_payment > 0
      ? ((result.total_interest / result.total_payment) * 100).toFixed(1)
      : '0';

    resultsEl.innerHTML = `
      <div class="emi-card">
        <div class="emi-summary">
          <div class="emi-summary__hero">
            <span class="emi-summary__label">Monthly EMI</span>
            <span class="emi-summary__emi">${FE.formatCurrency(result.emi)}</span>
          </div>
          <div class="emi-summary__grid">
            <div class="emi-stat">
              <span class="emi-stat__label">Principal</span>
              <span class="emi-stat__value">${FE.formatCurrency(result.principal)}</span>
            </div>
            <div class="emi-stat">
              <span class="emi-stat__label">Total Interest</span>
              <span class="emi-stat__value emi-stat__value--interest">${FE.formatCurrency(result.total_interest)}</span>
            </div>
            <div class="emi-stat">
              <span class="emi-stat__label">Total Payment</span>
              <span class="emi-stat__value">${FE.formatCurrency(result.total_payment)}</span>
            </div>
            <div class="emi-stat">
              <span class="emi-stat__label">Interest Share</span>
              <span class="emi-stat__value">${interestPct}%</span>
            </div>
          </div>
        </div>

        <div class="emi-charts">
          <div class="emi-chart-box">
            <h4 class="emi-chart-title">Principal vs Interest</h4>
            <canvas id="emi-breakdown-chart" height="220"></canvas>
          </div>
          <div class="emi-chart-box">
            <h4 class="emi-chart-title">Balance Over Time</h4>
            <canvas id="emi-schedule-chart" height="220"></canvas>
          </div>
        </div>

        <div class="emi-table-section">
          <h4 class="emi-table-title">Amortization Schedule</h4>
          <div class="emi-table-wrap">
            <table class="emi-table" id="emi-schedule-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>EMI</th>
                  <th>Principal</th>
                  <th>Interest</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    renderScheduleTable(result.schedule);
    renderCharts(result);
  }

  /**
   * Populate amortization table (shows every month; collapses for long tenures).
   * @param {Array} schedule
   */
  function renderScheduleTable(schedule) {
    const tbody = container.querySelector('#emi-schedule-table tbody');
    if (!tbody) return;

    const maxRows = 24;
    const showAll = schedule.length <= maxRows;
    const rows = showAll ? schedule : [
      ...schedule.slice(0, 6),
      null,
      ...schedule.slice(-6),
    ];

    tbody.innerHTML = rows
      .map((row) => {
        if (row === null) {
          return `<tr class="emi-table__ellipsis"><td colspan="5">… ${schedule.length - 12} more months …</td></tr>`;
        }
        return `
          <tr>
            <td>${row.month}</td>
            <td>${FE.formatCurrency(row.emi)}</td>
            <td>${FE.formatCurrency(row.principal)}</td>
            <td>${FE.formatCurrency(row.interest)}</td>
            <td>${FE.formatCurrency(row.balance)}</td>
          </tr>
        `;
      })
      .join('');
  }

  /**
   * Render Chart.js doughnut and line charts if Chart.js is available.
   * @param {Object} result
   */
  function renderCharts(result) {
    if (!global.Chart) {
      const chartBoxes = container.querySelectorAll('.emi-chart-box');
      chartBoxes.forEach((box) => {
        box.innerHTML += '<p class="emi-chart-fallback">Chart.js not loaded. Include Chart.js for visualizations.</p>';
      });
      return;
    }

    const breakdownCanvas = container.querySelector('#emi-breakdown-chart');
    const scheduleCanvas = container.querySelector('#emi-schedule-chart');

    if (breakdownCanvas) {
      breakdownChart = new global.Chart(breakdownCanvas, {
        type: 'doughnut',
        data: {
          labels: ['Principal', 'Total Interest'],
          datasets: [{
            data: [result.principal, result.total_interest],
            backgroundColor: ['#0f3460', '#ef4444'],
            borderWidth: 0,
            hoverOffset: 6,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { padding: 16, usePointStyle: true } },
            tooltip: {
              callbacks: {
                label(ctx) {
                  const val = ctx.parsed;
                  return `${ctx.label}: ${FE.formatCurrency(val)}`;
                },
              },
            },
          },
        },
      });
    }

    if (scheduleCanvas) {
      const labels = result.schedule.map((r) => `M${r.month}`);
      const balances = result.schedule.map((r) => r.balance);

      scheduleChart = new global.Chart(scheduleCanvas, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Outstanding Balance',
            data: balances,
            borderColor: '#0f3460',
            backgroundColor: 'rgba(15, 52, 96, 0.1)',
            fill: true,
            tension: 0.3,
            pointRadius: 0,
            pointHitRadius: 8,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              ticks: {
                maxTicksLimit: 12,
                callback(val, idx) {
                  const month = result.schedule[idx]?.month;
                  return month && month % 12 === 0 ? `Yr ${month / 12}` : '';
                },
              },
              grid: { display: false },
            },
            y: {
              ticks: {
                callback(value) {
                  return `₹${(Number(value) / 100000).toFixed(1)}L`;
                },
              },
            },
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label(ctx) {
                  return `Balance: ${FE.formatCurrency(ctx.parsed.y)}`;
                },
              },
            },
          },
        },
      });
    }
  }

  /**
   * Destroy existing Chart.js instances before re-render.
   */
  function destroyCharts() {
    if (breakdownChart) {
      breakdownChart.destroy();
      breakdownChart = null;
    }
    if (scheduleChart) {
      scheduleChart.destroy();
      scheduleChart = null;
    }
  }

  /**
   * Initialize EMI calculator in a DOM container.
   * @param {string|HTMLElement} target
   */
  function init(target) {
    container = typeof target === 'string' ? document.querySelector(target) : target;

    if (!container) {
      console.warn('EmiCalculator: container not found.');
      return;
    }

    renderForm();
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  global.EmiCalculator = { init, calculate, renderResult, destroyCharts };
})(typeof window !== 'undefined' ? window : globalThis);
