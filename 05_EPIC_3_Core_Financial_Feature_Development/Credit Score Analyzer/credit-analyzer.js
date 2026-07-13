/**
 * FinWise AI — Credit Score Analyzer
 * Interactive credit analysis with rating bands, risk meter, and suggestions.
 * Depends on: validation-rules.js, financial-engine.js
 */
(function (global) {
  'use strict';

  const FE = global.FinancialEngine;
  const VR = global.ValidationRules;

  if (!FE || !VR) {
    throw new Error('CreditAnalyzer requires FinancialEngine and ValidationRules.');
  }

  /** @type {HTMLElement|null} */
  let container = null;

  /** Credit band color mapping for the risk meter */
  const BAND_COLORS = {
    poor: '#ef4444',
    fair: '#f59e0b',
    good: '#3b82f6',
    very_good: '#10b981',
    excellent: '#059669',
  };

  /**
   * Build analyzer UI inside the container.
   */
  function renderForm() {
    if (!container) return;

    container.innerHTML = `
      <div class="ca-analyzer">
        <header class="ca-header">
          <h2 class="ca-title">Credit Score Analyzer</h2>
          <p class="ca-subtitle">
            Bands: Poor (300–579) · Fair (580–669) · Good (670–739) ·
            Very Good (740–799) · Excellent (800–900)
          </p>
        </header>

        <form class="ca-form" id="ca-form" novalidate>
          <label class="ca-field">
            <span class="ca-label">Credit Score (300–900)</span>
            <input
              type="range"
              name="creditScore"
              id="ca-slider"
              min="300"
              max="900"
              value="720"
              step="1"
            />
            <div class="ca-score-input-row">
              <input
                type="number"
                name="creditScoreNumber"
                id="ca-score-input"
                min="300"
                max="900"
                value="720"
              />
              <button type="submit" class="ca-btn ca-btn--primary">Analyze</button>
            </div>
          </label>
        </form>

        <div class="ca-results" id="ca-results" aria-live="polite"></div>
      </div>
    `;

    const slider = container.querySelector('#ca-slider');
    const numberInput = container.querySelector('#ca-score-input');
    const form = container.querySelector('#ca-form');

    slider.addEventListener('input', () => {
      numberInput.value = slider.value;
      analyzeAndRender(Number(slider.value));
    });

    numberInput.addEventListener('input', () => {
      const val = clampScore(Number(numberInput.value));
      slider.value = val;
      analyzeAndRender(val);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      analyzeAndRender(clampScore(Number(numberInput.value)));
    });

    analyzeAndRender(720);
  }

  /**
   * Clamp score to valid 300–900 range.
   * @param {number} score
   * @returns {number}
   */
  function clampScore(score) {
    if (!Number.isFinite(score)) return VR.CREDIT_SCORE_MIN;
    return Math.max(VR.CREDIT_SCORE_MIN, Math.min(VR.CREDIT_SCORE_MAX, score));
  }

  /**
   * Run analysis and update the results panel.
   * @param {number} score
   */
  function analyzeAndRender(score) {
    const validation = VR.validateCreditScore(score);
    if (!validation.valid) {
      renderError(validation.message);
      return;
    }
    const result = FE.analyzeCreditScore(score);
    renderResult(result);
  }

  /**
   * Programmatic credit analysis (no UI).
   * @param {number} score
   * @returns {Object}
   */
  function analyze(score) {
    return FE.analyzeCreditScore(clampScore(score));
  }

  /**
   * Render validation error.
   * @param {string} message
   */
  function renderError(message) {
    const resultsEl = container.querySelector('#ca-results');
    if (!resultsEl) return;

    resultsEl.innerHTML = `
      <div class="ca-card ca-card--error">
        <p>${escapeHtml(message)}</p>
      </div>
    `;
  }

  /**
   * Render credit analysis result with risk meter gauge.
   * @param {Object} result
   */
  function renderResult(result) {
    const resultsEl = container.querySelector('#ca-results');
    if (!resultsEl) return;

    const { rating, risk_meter: riskMeter, suggestions, credit_score: score } = result;
    const bandColor = BAND_COLORS[rating.band] || '#6b7280';
    const riskClass = `ca-risk-badge--${rating.risk_level}`;

    const bandMarkers = Object.entries(VR.CREDIT_BANDS)
      .map(([key, [min, max]]) => {
        const label = VR.CREDIT_BAND_LABELS[key];
        const active = rating.band === key ? ' ca-band--active' : '';
        return `<span class="ca-band${active}" data-band="${key}">${label}<br><small>${min}–${max}</small></span>`;
      })
      .join('');

    const suggestionsHtml = suggestions
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join('');

    /* SVG arc for risk meter: 180° semi-circle gauge */
    const meterAngle = (riskMeter / 100) * 180;
    const radians = ((180 - meterAngle) * Math.PI) / 180;
    const cx = 100;
    const cy = 95;
    const r = 75;
    const needleX = cx + r * Math.cos(radians);
    const needleY = cy - r * Math.sin(radians);

    resultsEl.innerHTML = `
      <div class="ca-card">
        <div class="ca-card__header">
          <div class="ca-score-display">
            <span class="ca-score-value" style="color: ${bandColor}">${score}</span>
            <span class="ca-score-label">Credit Score</span>
          </div>
          <span class="ca-risk-badge ${riskClass}">${capitalize(rating.risk_level)} Risk</span>
        </div>

        <div class="ca-rating-row">
          <span class="ca-rating-label">Rating</span>
          <span class="ca-rating-value" style="color: ${bandColor}">${escapeHtml(rating.rating)}</span>
        </div>

        <!-- Risk Meter Gauge -->
        <div class="ca-meter" role="meter" aria-valuenow="${riskMeter}" aria-valuemin="0" aria-valuemax="100" aria-label="Credit health meter">
          <svg class="ca-meter__svg" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="ca-meter-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#ef4444"/>
                <stop offset="25%" stop-color="#f59e0b"/>
                <stop offset="50%" stop-color="#3b82f6"/>
                <stop offset="75%" stop-color="#10b981"/>
                <stop offset="100%" stop-color="#059669"/>
              </linearGradient>
            </defs>
            <path d="M 25 95 A 75 75 0 0 1 175 95" fill="none" stroke="#e5e7eb" stroke-width="12" stroke-linecap="round"/>
            <path d="M 25 95 A 75 75 0 0 1 175 95" fill="none" stroke="url(#ca-meter-gradient)" stroke-width="12" stroke-linecap="round"
              stroke-dasharray="235.6" stroke-dashoffset="${235.6 - (riskMeter / 100) * 235.6}"/>
            <line x1="${cx}" y1="${cy}" x2="${needleX}" y2="${needleY}" stroke="#1a1a2e" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="${cx}" cy="${cy}" r="5" fill="#1a1a2e"/>
            <text x="${cx}" y="115" text-anchor="middle" class="ca-meter__text">${riskMeter}%</text>
          </svg>
          <div class="ca-meter__labels">
            <span>Poor</span>
            <span>Excellent</span>
          </div>
        </div>

        <div class="ca-bands">${bandMarkers}</div>

        <div class="ca-suggestions">
          <h4 class="ca-suggestions__heading">Recommendations</h4>
          <ul class="ca-suggestions__list">${suggestionsHtml}</ul>
        </div>
      </div>
    `;
  }

  /**
   * Initialize the analyzer inside a DOM container.
   * @param {string|HTMLElement} target
   */
  function init(target) {
    container = typeof target === 'string' ? document.querySelector(target) : target;

    if (!container) {
      console.warn('CreditAnalyzer: container not found.');
      return;
    }

    renderForm();
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  function capitalize(str) {
    const s = String(str);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  global.CreditAnalyzer = { init, analyze, renderResult };
})(typeof window !== 'undefined' ? window : globalThis);
