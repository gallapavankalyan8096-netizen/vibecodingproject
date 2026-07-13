/**
 * FinWise AI — Google Sheets Integration Service
 * Stores and reads assessment records via backend webhook proxy.
 */
(function (global) {
  "use strict";

  /** Supported record types for sheet export */
  var RECORD_TYPES = {
    LOAN: "loan_eligibility",
    CREDIT: "credit_analysis",
    EMI: "emi_calculation",
    GENERAL: "general",
  };

  /**
   * Build a standardized record payload for /api/sheets/store.
   * @param {string} type - One of RECORD_TYPES values
   * @param {Object} context
   * @returns {Object}
   */
  function buildRecord(type, context) {
    context = context || {};
    var user = (global.FinWiseApp && global.FinWiseApp.getUser()) || {};

    return {
      type: type || RECORD_TYPES.GENERAL,
      name: context.name || user.name || "",
      income: context.income != null ? context.income : user.income || "",
      amount: context.amount != null ? context.amount : context.loan_amount || "",
      score: context.score != null ? context.score : context.credit_score || "",
      result: context.result || context,
    };
  }

  /** @type {Object} Sheets service exposed on window */
  var SheetsService = {
    RECORD_TYPES: RECORD_TYPES,

    /**
     * Store a loan eligibility result.
     * @param {Object} eligibilityResult - API response data
     * @param {Object} [input] - Original form input
     * @returns {Promise<Object>}
     */
    storeLoanResult: async function (eligibilityResult, input) {
      var record = buildRecord(RECORD_TYPES.LOAN, {
        name: input && input.name,
        income: input && input.income,
        amount: input && input.loan_amount,
        score: input && input.credit_score,
        result: Object.assign({}, eligibilityResult, { input: input }),
      });
      return SheetsService.store(record);
    },

    /**
     * Store a credit analysis result.
     * @param {Object} analysisResult
     * @returns {Promise<Object>}
     */
    storeCreditResult: async function (analysisResult) {
      var record = buildRecord(RECORD_TYPES.CREDIT, {
        score: analysisResult.credit_score,
        result: analysisResult,
      });
      return SheetsService.store(record);
    },

    /**
     * Store an EMI calculation result.
     * @param {Object} emiResult
     * @param {Object} [input]
     * @returns {Promise<Object>}
     */
    storeEmiResult: async function (emiResult, input) {
      var record = buildRecord(RECORD_TYPES.EMI, {
        amount: input && input.principal,
        result: Object.assign({}, emiResult, { input: input }),
      });
      return SheetsService.store(record);
    },

    /**
     * POST /api/sheets/store — persist record to Google Sheets or local cache.
     * @param {Object} record
     * @returns {Promise<Object>}
     */
    store: async function (record) {
      if (!global.FinWiseAPI) {
        throw new Error("FinWiseAPI is not loaded");
      }

      var result = await global.FinWiseAPI.storeToSheets(record);

      if (global.Toast) {
        var storedLocally = result && result.stored === "local";
        global.Toast.show(
          storedLocally
            ? "Record saved locally (Sheets webhook not configured)"
            : "Record saved to Google Sheets",
          storedLocally ? "info" : "success"
        );
      }

      return result;
    },

    /**
     * GET /api/sheets/read — fetch recent exports and records.
     * @returns {Promise<{exports: Array, loan_records: Array, credit_reports: Array}>}
     */
    read: async function () {
      if (!global.FinWiseAPI) {
        throw new Error("FinWiseAPI is not loaded");
      }
      return global.FinWiseAPI.readSheets();
    },

    /**
     * Render recent records into a table container.
     * @param {HTMLElement|string} container
     * @param {number} [limit=10]
     */
    renderRecentRecords: async function (container, limit) {
      var el =
        typeof container === "string"
          ? document.querySelector(container)
          : container;
      if (!el) return;

      el.innerHTML = '<p class="text-muted">Loading records…</p>';

      try {
        var data = await SheetsService.read();
        var exports = (data.exports || []).slice(-(limit || 10)).reverse();

        if (exports.length === 0) {
          el.innerHTML = '<p class="text-muted">No stored records yet.</p>';
          return;
        }

        var rows = exports
          .map(function (rec) {
            return (
              "<tr>" +
              "<td>" +
              formatTimestamp(rec.timestamp) +
              "</td>" +
              "<td>" +
              escapeHtml(rec.type || "—") +
              "</td>" +
              "<td>" +
              escapeHtml(rec.name || "—") +
              "</td>" +
              "<td>" +
              escapeHtml(String(rec.amount || rec.income || "—")) +
              "</td>" +
              "<td>" +
              escapeHtml(String(rec.score || "—")) +
              "</td>" +
              "</tr>"
            );
          })
          .join("");

        el.innerHTML =
          '<table class="sheets-table">' +
          "<thead><tr><th>Date</th><th>Type</th><th>Name</th><th>Amount</th><th>Score</th></tr></thead>" +
          "<tbody>" +
          rows +
          "</tbody></table>";
      } catch (err) {
        el.innerHTML =
          '<p class="text-danger">Failed to load records: ' +
          escapeHtml(err.message) +
          "</p>";
      }
    },

    /**
     * Check if Google Sheets integration is configured (via health endpoint).
     * @returns {Promise<boolean>}
     */
    isConfigured: async function () {
      if (!global.FinWiseAPI) return false;
      try {
        var health = await global.FinWiseAPI.health();
        return !!(health && health.sheets_configured);
      } catch (e) {
        return false;
      }
    },
  };

  function formatTimestamp(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return iso;
    }
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  global.SheetsService = SheetsService;
})(typeof window !== "undefined" ? window : global);
