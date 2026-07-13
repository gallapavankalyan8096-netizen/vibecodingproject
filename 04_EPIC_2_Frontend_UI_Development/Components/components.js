/**
 * FinWise AI — Reusable UI Components
 * Shared helpers for cards, badges, and modal dialogs.
 */
(function (global) {
  "use strict";

  /**
   * Create a glass card element with optional title and content.
   * @param {Object} opts
   * @returns {HTMLElement}
   */
  function createCard(opts) {
    opts = opts || {};
    var card = document.createElement("div");
    card.className = "glass-card " + (opts.className || "");

    if (opts.title) {
      var h = document.createElement("h3");
      h.textContent = opts.title;
      card.appendChild(h);
    }

    if (opts.html) {
      var content = document.createElement("div");
      content.innerHTML = opts.html;
      card.appendChild(content);
    } else if (opts.text) {
      var p = document.createElement("p");
      p.textContent = opts.text;
      card.appendChild(p);
    }

    return card;
  }

  /**
   * Create a status badge span.
   * @param {string} text
   * @param {"success"|"warning"|"danger"|"info"} type
   * @returns {HTMLElement}
   */
  function createBadge(text, type) {
    var badge = document.createElement("span");
    badge.className = "badge badge-" + (type || "info");
    badge.textContent = text;
    return badge;
  }

  /**
   * Render risk level badge with color coding.
   * @param {string} level - low | medium | high
   * @returns {string} HTML string
   */
  function riskBadgeHtml(level) {
    var map = { low: "success", medium: "warning", high: "danger" };
    var type = map[level] || "info";
    return '<span class="badge badge-' + type + '">' + (level || "—") + "</span>";
  }

  /**
   * Format Indian currency.
   * @param {number} amount
   * @returns {string}
   */
  function formatINR(amount) {
    return "₹" + (Number(amount) || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }

  /**
   * Escape HTML to prevent XSS in dynamic content.
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  global.FinWiseComponents = {
    createCard: createCard,
    createBadge: createBadge,
    riskBadgeHtml: riskBadgeHtml,
    formatINR: formatINR,
    escapeHtml: escapeHtml,
  };
})(typeof window !== "undefined" ? window : global);
