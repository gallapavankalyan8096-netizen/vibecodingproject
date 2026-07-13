/**
 * FinWise AI — Claude Prompt Templates
 * Reusable prompt builders for financial advisory, loan, and credit scenarios.
 */
(function (global) {
  "use strict";

  var SYSTEM_ROLE =
    "You are FinWise AI, a professional financial advisor specializing in Indian personal finance, " +
    "loan eligibility, credit improvement, and EMI planning. Provide practical, actionable advice " +
    "in clear language. Use INR (₹) for amounts.";

  /**
   * Format currency for prompt context.
   * @param {number} amount
   * @returns {string}
   */
  function fmt(amount) {
    var num = Number(amount) || 0;
    return "₹" + num.toLocaleString("en-IN");
  }

  /** @type {Object} Prompt template builders */
  var PromptTemplates = {
    /** System instruction shared across prompts */
    systemRole: SYSTEM_ROLE,

    /**
     * General financial advice — returns JSON array format expected by backend.
     * @param {{income: number, expenses: number, credit_score?: number, goal?: string}} profile
     * @returns {string}
     */
    financialAdvice: function (profile) {
      var income = profile.income || 0;
      var expenses = profile.expenses || 0;
      var savings = Math.max(0, income - expenses);
      var savingsRate = income > 0 ? ((savings / income) * 100).toFixed(1) : 0;

      return (
        SYSTEM_ROLE +
        "\n\nUser profile:\n" +
        "- Monthly Income: " +
        fmt(income) +
        "\n" +
        "- Monthly Expenses: " +
        fmt(expenses) +
        "\n" +
        "- Estimated Savings: " +
        fmt(savings) +
        " (" +
        savingsRate +
        "% of income)\n" +
        "- Credit Score: " +
        (profile.credit_score || 700) +
        "\n" +
        "- Financial Goal: " +
        (profile.goal || "general savings") +
        "\n\n" +
        "Provide exactly 5 actionable financial tips in a JSON array format with fields: " +
        '"title" (string), "description" (string), "priority" ("high"|"medium"|"low"). ' +
        "Return ONLY a valid JSON array, no markdown or extra text."
      );
    },

    /**
     * Loan eligibility explanation for user-facing summary.
     * @param {Object} eligibilityResult - API response from /api/loan/eligibility
     * @returns {string}
     */
    loanEligibilitySummary: function (eligibilityResult) {
      var input = eligibilityResult.input || {};
      return (
        SYSTEM_ROLE +
        "\n\nLoan eligibility assessment:\n" +
        "- Eligible: " +
        (eligibilityResult.eligible ? "Yes" : "No") +
        "\n" +
        "- Monthly Income: " +
        fmt(input.income) +
        "\n" +
        "- Loan Amount: " +
        fmt(input.loan_amount) +
        "\n" +
        "- Tenure: " +
        (input.tenure_months || 0) +
        " months\n" +
        "- Credit Score: " +
        (input.credit_score || "N/A") +
        "\n" +
        "- EMI: " +
        fmt(eligibilityResult.emi || eligibilityResult.monthly_emi) +
        "\n" +
        "- EMI Ratio: " +
        (eligibilityResult.emi_ratio || 0) +
        "%\n" +
        "- Risk Level: " +
        (eligibilityResult.risk_level || "unknown") +
        "\n" +
        "- Reasons: " +
        (eligibilityResult.reasons || []).join("; ") +
        "\n\n" +
        "Write a concise 3–4 sentence summary explaining the result in plain language for the borrower. " +
        "Include one specific next step. No JSON — plain text only."
      );
    },

    /**
     * Credit score improvement plan.
     * @param {{credit_score: number, rating?: Object}} analysis
     * @returns {string}
     */
    creditImprovement: function (analysis) {
      var score = analysis.credit_score || 0;
      var rating = (analysis.rating && analysis.rating.rating) || "Unknown";

      return (
        SYSTEM_ROLE +
        "\n\nCredit analysis:\n" +
        "- Score: " +
        score +
        " (" +
        rating +
        ")\n" +
        "- Risk Meter: " +
        (analysis.risk_meter || 0) +
        "%\n\n" +
        "Provide a prioritized 90-day credit improvement plan with exactly 4 steps. " +
        "Return a JSON array with fields: \"title\", \"description\", \"timeline\" (e.g. \"Week 1-2\"). " +
        "Return ONLY valid JSON array."
      );
    },

    /**
     * EMI and affordability guidance.
     * @param {{principal: number, interest_rate: number, tenure_months: number, emi?: number, income?: number}} data
     * @returns {string}
     */
    emiGuidance: function (data) {
      return (
        SYSTEM_ROLE +
        "\n\nEMI calculation context:\n" +
        "- Principal: " +
        fmt(data.principal) +
        "\n" +
        "- Interest Rate: " +
        (data.interest_rate || 0) +
        "% p.a.\n" +
        "- Tenure: " +
        (data.tenure_months || 0) +
        " months\n" +
        "- Monthly EMI: " +
        fmt(data.emi || 0) +
        "\n" +
        (data.income ? "- Monthly Income: " + fmt(data.income) + "\n" : "") +
        "\n" +
        "Explain whether this EMI is reasonable and suggest 3 practical tips to manage repayments. " +
        "Return JSON: { \"affordable\": boolean, \"summary\": string, \"tips\": [{\"title\": string, \"description\": string}] }"
      );
    },

    /**
     * Risk assessment narrative for dashboard display.
     * @param {{risk_level: string, eligible: boolean, credit_score?: number}} context
     * @returns {string}
     */
    riskAssessment: function (context) {
      return (
        SYSTEM_ROLE +
        "\n\nRisk context:\n" +
        "- Risk Level: " +
        (context.risk_level || "medium") +
        "\n" +
        "- Loan Eligible: " +
        (context.eligible ? "Yes" : "No") +
        "\n" +
        "- Credit Score: " +
        (context.credit_score || "N/A") +
        "\n\n" +
        "Write a brief (2–3 sentences) risk assessment for the user. Plain text only."
      );
    },
  };

  global.PromptTemplates = PromptTemplates;
})(typeof window !== "undefined" ? window : global);
