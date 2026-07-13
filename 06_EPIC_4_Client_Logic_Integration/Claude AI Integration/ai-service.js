/**
 * FinWise AI — AI Service Layer
 * Prompt construction, backend AI calls, and response parsing for financial advice.
 */
(function (global) {
  "use strict";

  /**
   * Parse JSON from Claude or API text, tolerating markdown code fences.
   * @param {string} text
   * @returns {*}
   */
  function extractJson(text) {
    if (!text || typeof text !== "string") return null;

    var trimmed = text.trim();

    // Strip ```json ... ``` wrappers
    var fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch) {
      trimmed = fenceMatch[1].trim();
    }

    try {
      return JSON.parse(trimmed);
    } catch (e) {
      // Try to locate first JSON array or object in text
      var arrayMatch = trimmed.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        try {
          return JSON.parse(arrayMatch[0]);
        } catch (e2) {
          /* fall through */
        }
      }
      var objectMatch = trimmed.match(/\{[\s\S]*\}/);
      if (objectMatch) {
        try {
          return JSON.parse(objectMatch[0]);
        } catch (e3) {
          /* fall through */
        }
      }
    }
    return null;
  }

  /**
   * Normalize tip objects from various response shapes.
   * @param {Array|Object} raw
   * @returns {Array<{title: string, description: string, priority: string}>}
   */
  function normalizeTips(raw) {
    var list = Array.isArray(raw) ? raw : raw && raw.tips ? raw.tips : [];

    return list.map(function (item, index) {
      if (typeof item === "string") {
        return {
          title: "Tip " + (index + 1),
          description: item,
          priority: "medium",
        };
      }
      return {
        title: item.title || item.name || "Financial Tip",
        description: item.description || item.text || item.content || "",
        priority: item.priority || "medium",
      };
    });
  }

  /**
   * Parse pipe-delimited or numbered line format (legacy Claude responses).
   * @param {string} text
   * @returns {Array<{title: string, description: string, priority: string}>}
   */
  function parseLineFormat(text) {
    var tips = [];
    var lines = text.split("\n").filter(function (l) {
      return l.trim().length > 0;
    });

    lines.forEach(function (line, index) {
      var cleaned = line.replace(/^\d+[\.\)]\s*/, "").replace(/^[-*]\s*/, "").trim();
      var parts = cleaned.split("|");

      if (parts.length >= 2) {
        tips.push({
          title: parts[0].trim(),
          description: parts[1].trim(),
          priority: index === 0 ? "high" : "medium",
        });
      } else if (cleaned.length > 10) {
        tips.push({
          title: "Financial Tip",
          description: cleaned,
          priority: "medium",
        });
      }
    });

    return tips.slice(0, 6);
  }

  /**
   * Local fallback tips when API is unavailable (mirrors backend logic).
   * @param {Object} profile
   * @returns {Array}
   */
  function getLocalFallbackTips(profile) {
    var income = Number(profile.income) || 0;
    var expenses = Number(profile.expenses) || 0;
    var creditScore = Number(profile.credit_score) || 700;
    var goal = profile.goal || "general savings";
    var savings = Math.max(0, income - expenses);
    var tips = [];

    if (savings < income * 0.1) {
      tips.push({
        title: "Reduce Discretionary Spending",
        description:
          "Aim to save at least 10% of income. Review subscriptions and dining expenses.",
        priority: "high",
      });
    } else {
      tips.push({
        title: "Build Emergency Fund",
        description:
          "You can save ₹" +
          savings.toLocaleString("en-IN") +
          "/month. Target 6 months of expenses in a liquid fund.",
        priority: "high",
      });
    }

    if (creditScore < 650) {
      tips.push({
        title: "Improve Credit Score",
        description:
          "Pay bills on time and reduce credit utilization below 30% to reach 650+.",
        priority: "high",
      });
    }

    tips.push(
      {
        title: "Automate Savings",
        description: "Set up auto-transfer to a separate savings account on payday.",
        priority: "medium",
      },
      {
        title: "Diversify Investments",
        description: "Consider SIP in index funds for long-term wealth building.",
        priority: "medium",
      },
      {
        title: "Goal: " + goal,
        description: "Create a dedicated fund and track progress monthly with a budgeting app.",
        priority: "low",
      }
    );

    return tips;
  }

  /** @type {Object} AI service exposed on window */
  var AIService = {
    /**
     * Parse any AI response text into structured tips.
     * @param {string} text - Raw Claude or API text
     * @returns {Array<{title: string, description: string, priority: string}>}
     */
    parseTipsResponse: function (text) {
      var parsed = extractJson(text);
      if (parsed) {
        return normalizeTips(parsed);
      }
      return parseLineFormat(text);
    },

    /**
     * Parse structured JSON advice (EMI guidance, credit plan, etc.).
     * @param {string} text
     * @returns {Object|null}
     */
    parseJsonResponse: function (text) {
      return extractJson(text);
    },

    /**
     * Build prompt using PromptTemplates if available.
     * @param {string} templateName - financialAdvice | loanEligibilitySummary | creditImprovement | emiGuidance
     * @param {Object} data
     * @returns {string}
     */
    buildPrompt: function (templateName, data) {
      if (global.PromptTemplates && typeof global.PromptTemplates[templateName] === "function") {
        return global.PromptTemplates[templateName](data);
      }
      return "Provide financial advice for: " + JSON.stringify(data);
    },

    /**
     * Fetch personalized financial advice via backend /api/ai/advice.
     * @param {{income: number, expenses: number, goal?: string, credit_score?: number}} profile
     * @returns {Promise<{tips: Array, source: string, timestamp?: string}>}
     */
    getRecommendations: async function (profile) {
      if (!global.FinWiseAPI) {
        return {
          tips: getLocalFallbackTips(profile),
          source: "local",
        };
      }

      try {
        var result = await global.FinWiseAPI.getFinancialAdvice({
          income: profile.income || 0,
          expenses: profile.expenses || 0,
          goal: profile.goal || "general savings",
          credit_score: profile.credit_score || 700,
        });

        return {
          tips: normalizeTips(result.tips || []),
          source: result.source || "api",
          timestamp: result.timestamp,
        };
      } catch (err) {
        console.warn("[AIService] API fallback:", err.message);
        return {
          tips: getLocalFallbackTips(profile),
          source: "local",
          error: err.message,
        };
      }
    },

    /**
     * Render tips into a DOM container.
     * @param {HTMLElement|string} container - Element or selector
     * @param {Array} tips
     * @param {string} [source]
     */
    renderTips: function (container, tips, source) {
      var el =
        typeof container === "string"
          ? document.querySelector(container)
          : container;
      if (!el) return;

      if (!tips || tips.length === 0) {
        el.innerHTML = '<p class="text-muted">No recommendations available.</p>';
        return;
      }

      var html =
        (source
          ? '<p class="ai-source-badge"><small>Powered by ' +
            (source === "claude" ? "Claude AI" : source === "local" ? "Local Advisor" : "FinWise AI") +
            "</small></p>"
          : "") +
        '<ul class="ai-tips-list">';

      tips.forEach(function (tip) {
        var priorityClass = "priority-" + (tip.priority || "medium");
        html +=
          '<li class="ai-tip ' +
          priorityClass +
          '">' +
          "<strong>" +
          escapeHtml(tip.title) +
          "</strong>" +
          "<p>" +
          escapeHtml(tip.description) +
          "</p>" +
          "</li>";
      });

      html += "</ul>";
      el.innerHTML = html;
    },

    /** Expose local fallback for offline/demo mode */
    getLocalFallbackTips: getLocalFallbackTips,
  };

  /**
   * Escape HTML to prevent XSS when rendering AI content.
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  global.AIService = AIService;
})(typeof window !== "undefined" ? window : global);
