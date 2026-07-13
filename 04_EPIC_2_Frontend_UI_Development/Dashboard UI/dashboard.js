/**
 * FinWise AI — Dashboard UI Controller
 * Binds dashboard widgets to API services: stats, EMI, eligibility, AI tips.
 */
(function (global) {
  "use strict";

  var _user = null;
  var _initialized = false;

  /**
   * Safely set text content on an element by ID.
   * @param {string} id
   * @param {string} text
   */
  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /**
   * Format currency via FinWiseApp helper or fallback.
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    if (global.FinWiseApp && global.FinWiseApp.formatCurrency) {
      return global.FinWiseApp.formatCurrency(amount);
    }
    return "₹" + (Number(amount) || 0).toLocaleString("en-IN");
  }

  /**
   * Populate user greeting and profile stats in dashboard header.
   * @param {Object} user
   */
  function renderUserHeader(user) {
    if (!user) return;

    setText("dash-greeting", "Welcome back, " + (user.name || "User"));
    setText("dash-email", user.email || "");
    setText("stat-user-name", user.name || "—");

    var avatar = document.getElementById("dash-avatar");
    if (avatar && global.FinWiseApp) {
      avatar.textContent = global.FinWiseApp.getInitials(user.name);
    }
  }

  /**
   * Update dashboard stat cards with placeholder or loaded data.
   * @param {Object} [stats]
   */
  function renderStats(stats) {
    stats = stats || {};
    setText("stat-eligibility", stats.eligibility || "—");
    setText("stat-credit", stats.creditScore != null ? String(stats.creditScore) : "—");
    setText("stat-emi", stats.emi != null ? formatCurrency(stats.emi) : "—");
    setText("stat-income", stats.income != null ? formatCurrency(stats.income) : "—");
  }

  /**
   * Render eligibility result panel.
   * @param {Object} result - API eligibility response
   */
  function renderEligibilityResult(result) {
    var panel = document.getElementById("eligibility-result");
    if (!panel || !result) return;

    var eligible = result.eligible;
    var statusClass = eligible ? "status-approved" : "status-rejected";
    var statusText = eligible ? "Eligible" : "Not Eligible";

    panel.innerHTML =
      '<div class="result-card ' +
      statusClass +
      '">' +
      '<h3 class="result-status">' +
      statusText +
      "</h3>" +
      '<p class="result-score">Eligibility Score: ' +
      (result.eligibility_score || 0) +
      "/100</p>" +
      '<div class="result-metrics">' +
      "<div><span>Monthly EMI</span><strong>" +
      formatCurrency(result.emi || result.monthly_emi) +
      "</strong></div>" +
      "<div><span>EMI Ratio</span><strong>" +
      (result.emi_ratio || 0) +
      "%</strong></div>" +
      "<div><span>Risk Level</span><strong>" +
      (result.risk_level || "—") +
      "</strong></div>" +
      "<div><span>Credit Rating</span><strong>" +
      (result.credit_rating || "—") +
      "</strong></div>" +
      "</div>" +
      '<ul class="result-reasons">' +
      (result.reasons || [])
        .map(function (r) {
          return "<li>" + escapeHtml(r) + "</li>";
        })
        .join("") +
      "</ul>" +
      "</div>";

    panel.hidden = false;
    renderStats({
      eligibility: statusText,
      emi: result.emi || result.monthly_emi,
    });
  }

  /**
   * Render EMI calculator output.
   * @param {Object} result
   */
  function renderEmiResult(result) {
    setText("emi-value", formatCurrency(result.emi));
    setText("emi-total", formatCurrency(result.total_payment));
    setText("emi-interest", formatCurrency(result.total_interest));

    var scheduleEl = document.getElementById("emi-schedule");
    if (!scheduleEl || !result.schedule) return;

    var rows = result.schedule
      .map(function (row) {
        return (
          "<tr><td>" +
          row.month +
          "</td><td>" +
          formatCurrency(row.emi) +
          "</td><td>" +
          formatCurrency(row.principal) +
          "</td><td>" +
          formatCurrency(row.interest) +
          "</td><td>" +
          formatCurrency(row.balance) +
          "</td></tr>"
        );
      })
      .join("");

    scheduleEl.innerHTML =
      "<table><thead><tr><th>Month</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Balance</th></tr></thead><tbody>" +
      rows +
      "</tbody></table>";

    if (result.full_schedule_available) {
      scheduleEl.insertAdjacentHTML(
        "beforeend",
        '<p class="text-muted"><small>Showing first 12 months of ' +
          result.total_months +
          " total</small></p>"
      );
    }
  }

  /**
   * Render credit analysis meter and suggestions.
   * @param {Object} result
   */
  function renderCreditResult(result) {
    var meter = document.getElementById("credit-meter-fill");
    if (meter) {
      meter.style.width = (result.risk_meter || 0) + "%";
    }

    setText("credit-score-display", String(result.credit_score));
    setText(
      "credit-rating-display",
      (result.rating && result.rating.rating) || "—"
    );

    var list = document.getElementById("credit-suggestions");
    if (list && result.suggestions) {
      list.innerHTML = result.suggestions
        .map(function (s) {
          return "<li>" + escapeHtml(s) + "</li>";
        })
        .join("");
    }

    renderStats({ creditScore: result.credit_score });
  }

  /**
   * Wire loan eligibility form submit handler.
   */
  function bindEligibilityForm() {
    var form = document.getElementById("loan-eligibility-form");
    if (!form || !global.FinWiseAPI) return;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      var data = {
        age: form.querySelector('[name="age"]')?.value,
        income: form.querySelector('[name="income"]')?.value,
        credit_score: form.querySelector('[name="credit_score"]')?.value,
        loan_amount: form.querySelector('[name="loan_amount"]')?.value,
        tenure_months: form.querySelector('[name="tenure_months"]')?.value,
        interest_rate: form.querySelector('[name="interest_rate"]')?.value || 10,
        existing_emi: form.querySelector('[name="existing_emi"]')?.value || 0,
      };

      if (global.FormValidation) {
        var check = global.FormValidation.validateLoanForm(data);
        if (!check.valid) {
          Object.keys(check.errors).forEach(function (field) {
            var input = form.querySelector('[name="' + field + '"]');
            global.FormValidation.showFieldError(input, check.errors[field]);
          });
          if (global.Toast) global.Toast.show("Please fix form errors", "warning");
          return;
        }
      }

      try {
        var result = await global.FinWiseAPI.checkLoanEligibility(data);
        renderEligibilityResult(result);

        if (global.SheetsService) {
          global.SheetsService.storeLoanResult(result, data).catch(function () {});
        }

        if (global.Toast) {
          global.Toast.show(
            result.eligible ? "You are eligible for this loan!" : "Eligibility check complete",
            result.eligible ? "success" : "info"
          );
        }
      } catch (err) {
        if (global.Toast) global.Toast.show(err.message, "error");
      }
    });
  }

  /**
   * Wire EMI calculator form.
   */
  function bindEmiForm() {
    var form = document.getElementById("emi-calculator-form");
    if (!form || !global.FinWiseAPI) return;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      var payload = {
        principal: form.querySelector('[name="principal"]')?.value,
        interest_rate: form.querySelector('[name="interest_rate"]')?.value,
        tenure_months: form.querySelector('[name="tenure_months"]')?.value,
      };

      if (global.FormValidation) {
        var checks = [
          global.FormValidation.loanAmount(payload.principal),
          global.FormValidation.interestRate(payload.interest_rate),
          global.FormValidation.tenure(payload.tenure_months),
        ];
        if (checks.some(function (c) {
          return !c.valid;
        })) {
          if (global.Toast) global.Toast.show("Please enter valid EMI parameters", "warning");
          return;
        }
      }

      try {
        var result = await global.FinWiseAPI.calculateEmi(payload);
        renderEmiResult(result);
        renderStats({ emi: result.emi });
      } catch (err) {
        if (global.Toast) global.Toast.show(err.message, "error");
      }
    });
  }

  /**
   * Wire credit analysis form.
   */
  function bindCreditForm() {
    var form = document.getElementById("credit-analysis-form");
    if (!form || !global.FinWiseAPI) return;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      var score = form.querySelector('[name="credit_score"]')?.value;

      if (global.FormValidation) {
        var check = global.FormValidation.creditScore(score);
        if (!check.valid) {
          if (global.Toast) global.Toast.show(check.message, "warning");
          return;
        }
      }

      try {
        var result = await global.FinWiseAPI.analyzeCredit({ credit_score: score });
        renderCreditResult(result);

        if (global.SheetsService) {
          global.SheetsService.storeCreditResult(result).catch(function () {});
        }
      } catch (err) {
        if (global.Toast) global.Toast.show(err.message, "error");
      }
    });
  }

  /**
   * Load AI recommendations into dashboard panel.
   */
  async function loadAiRecommendations() {
    var container = document.getElementById("ai-recommendations");
    if (!container || !global.AIService) return;

    container.innerHTML = '<p class="text-muted">Loading recommendations…</p>';

    var profile = {
      income:
        Number(document.querySelector('[name="income"]')?.value) ||
        (_user && _user.income) ||
        50000,
      expenses: Number(document.querySelector('[name="expenses"]')?.value) || 30000,
      credit_score: Number(document.querySelector('[name="credit_score"]')?.value) || 700,
      goal: document.querySelector('[name="goal"]')?.value || "general savings",
    };

    var response = await global.AIService.getRecommendations(profile);
    global.AIService.renderTips(container, response.tips, response.source);
  }

  /**
   * Bind refresh button for AI tips.
   */
  function bindAiPanel() {
    var btn = document.getElementById("refresh-ai-tips");
    if (btn) {
      btn.addEventListener("click", loadAiRecommendations);
    }
    loadAiRecommendations();
  }

  /**
   * Check API health and show integration status badges.
   */
  async function checkIntegrations() {
    if (!global.FinWiseAPI) return;

    try {
      var health = await global.FinWiseAPI.health();
      setText("api-status", health.status || "unknown");
      setText("claude-status", health.claude_configured ? "Connected" : "Local mode");
      setText("sheets-status", health.sheets_configured ? "Connected" : "Local cache");
    } catch (e) {
      setText("api-status", "offline");
    }
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  /** @type {Object} Dashboard UI controller */
  var DashboardUI = {
    /**
     * Initialize dashboard — call from FinWiseApp after auth.
     * @param {Object} user
     */
    init: function (user) {
      if (_initialized) return;
      _initialized = true;
      _user = user;

      renderUserHeader(user);
      renderStats({ income: user && user.income });
      bindEligibilityForm();
      bindEmiForm();
      bindCreditForm();
      bindAiPanel();
      checkIntegrations();
    },

    renderEligibilityResult: renderEligibilityResult,
    renderEmiResult: renderEmiResult,
    renderCreditResult: renderCreditResult,
    loadAiRecommendations: loadAiRecommendations,
    refresh: function () {
      checkIntegrations();
      loadAiRecommendations();
    },
  };

  global.DashboardUI = DashboardUI;
})(typeof window !== "undefined" ? window : global);
