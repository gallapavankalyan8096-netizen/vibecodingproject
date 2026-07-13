/**
 * FinWise AI — REST API Client
 * Fetch wrappers for all backend endpoints with loading state and error handling.
 * Base URL resolves to same-origin so requests hit /api/... on the Flask server.
 */
(function (global) {
  "use strict";

  /** @type {boolean} Global loading flag for concurrent request tracking */
  let _loadingCount = 0;

  /** @type {Set<Function>} Subscribers notified on loading state changes */
  const _loadingListeners = new Set();

  /**
   * Resolve API base URL.
   * Defaults to '' so fetch("/api/...") uses same-origin relative paths.
   * Override with window.FINWISE_API_BASE or set to location.origin if needed.
   */
  function getBaseUrl() {
    if (typeof global.FINWISE_API_BASE === "string") {
      return global.FINWISE_API_BASE;
    }
    return "";
  }

  /**
   * Notify all loading state subscribers.
   * @param {boolean} isLoading
   */
  function notifyLoading(isLoading) {
    _loadingListeners.forEach(function (fn) {
      try {
        fn(isLoading, _loadingCount);
      } catch (err) {
        console.error("[FinWiseAPI] Loading listener error:", err);
      }
    });
  }

  /**
   * Increment loading counter and notify UI.
   */
  function startLoading() {
    _loadingCount += 1;
    notifyLoading(true);
  }

  /**
   * Decrement loading counter and notify UI when all requests complete.
   */
  function stopLoading() {
    _loadingCount = Math.max(0, _loadingCount - 1);
    if (_loadingCount === 0) {
      notifyLoading(false);
    }
  }

  /**
   * Custom API error with HTTP status and server message.
   */
  function ApiError(message, status, body) {
    this.name = "ApiError";
    this.message = message || "Request failed";
    this.status = status || 0;
    this.body = body || null;
  }
  ApiError.prototype = Object.create(Error.prototype);
  ApiError.prototype.constructor = ApiError;

  /**
   * Core fetch wrapper with credentials, JSON handling, and standard envelope parsing.
   * @param {string} path - API path starting with /api
   * @param {RequestInit} [options]
   * @param {boolean} [trackLoading=true]
   * @returns {Promise<{success: boolean, data: *, message: string, timestamp: string}>}
   */
  async function request(path, options, trackLoading) {
    if (trackLoading !== false) {
      startLoading();
    }

    const url = getBaseUrl() + path;
    const config = Object.assign(
      {
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      },
      options || {}
    );

    if (config.body && typeof config.body === "object" && !(config.body instanceof FormData)) {
      config.headers = Object.assign({}, config.headers, {
        "Content-Type": "application/json",
      });
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      let payload = null;

      const contentType = response.headers.get("content-type") || "";
      if (contentType.indexOf("application/json") !== -1) {
        payload = await response.json();
      } else {
        const text = await response.text();
        payload = { success: response.ok, message: text, data: null };
      }

      if (!response.ok || payload.success === false) {
        throw new ApiError(
          payload.message || "HTTP " + response.status,
          response.status,
          payload
        );
      }

      return payload;
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }
      throw new ApiError(
        err.message || "Network error — check your connection",
        0,
        null
      );
    } finally {
      if (trackLoading !== false) {
        stopLoading();
      }
    }
  }

  /**
   * Extract data field from API envelope or throw on failure.
   * @param {Promise} promise
   * @returns {Promise<*>}
   */
  async function unwrap(promise) {
    const result = await promise;
    return result.data;
  }

  /** @type {Object} FinWise API client exposed on window */
  const FinWiseAPI = {
    /** @returns {string} Current API base URL */
    getBaseUrl: getBaseUrl,

    /** @returns {boolean} Whether any API call is in progress */
    isLoading: function () {
      return _loadingCount > 0;
    },

    /**
     * Subscribe to loading state changes.
     * @param {Function} callback - (isLoading, count) => void
     * @returns {Function} Unsubscribe function
     */
    onLoadingChange: function (callback) {
      if (typeof callback !== "function") {
        return function () {};
      }
      _loadingListeners.add(callback);
      return function () {
        _loadingListeners.delete(callback);
      };
    },

    /** @returns {ApiError} Constructor for typed error handling */
    ApiError: ApiError,

    // ─── Health ─────────────────────────────────────────────────────────────

    /** GET /api/health — Server and integration status */
    health: function () {
      return unwrap(request("/api/health", { method: "GET" }));
    },

    // ─── Authentication ─────────────────────────────────────────────────────

    /**
     * POST /api/auth/register
     * @param {{name: string, email: string, phone: string, password: string}} payload
     */
    register: function (payload) {
      return unwrap(
        request("/api/auth/register", { method: "POST", body: payload })
      );
    },

    /**
     * POST /api/auth/login
     * @param {{email: string, password: string}} payload
     */
    login: function (payload) {
      return unwrap(
        request("/api/auth/login", { method: "POST", body: payload })
      );
    },

    /** POST /api/auth/logout */
    logout: function () {
      return unwrap(request("/api/auth/logout", { method: "POST" }));
    },

    /** GET /api/auth/me — Current session user */
    me: function () {
      return unwrap(request("/api/auth/me", { method: "GET" }));
    },

    // ─── Loan Eligibility ─────────────────────────────────────────────────────

    /**
     * POST /api/loan/eligibility
     * @param {Object} payload - income, credit_score, age, loan_amount, tenure_months, interest_rate, existing_emi
     */
    checkLoanEligibility: function (payload) {
      return unwrap(
        request("/api/loan/eligibility", { method: "POST", body: payload })
      );
    },

    // ─── Credit Analysis ──────────────────────────────────────────────────────

    /**
     * POST /api/credit/analyze
     * @param {{credit_score: number}} payload
     */
    analyzeCredit: function (payload) {
      return unwrap(
        request("/api/credit/analyze", { method: "POST", body: payload })
      );
    },

    // ─── EMI Calculator ───────────────────────────────────────────────────────

    /**
     * POST /api/emi/calculate
     * @param {{principal: number, interest_rate: number, tenure_months: number}} payload
     */
    calculateEmi: function (payload) {
      return unwrap(
        request("/api/emi/calculate", { method: "POST", body: payload })
      );
    },

    // ─── AI Financial Advisor ─────────────────────────────────────────────────

    /**
     * POST /api/ai/advice
     * @param {{income: number, expenses: number, goal?: string, credit_score?: number}} payload
     */
    getFinancialAdvice: function (payload) {
      return unwrap(
        request("/api/ai/advice", { method: "POST", body: payload })
      );
    },

    // ─── Google Sheets ────────────────────────────────────────────────────────

    /**
     * POST /api/sheets/store
     * @param {{type?: string, name?: string, income?: *, amount?: *, score?: *, result?: Object}} payload
     */
    storeToSheets: function (payload) {
      return unwrap(
        request("/api/sheets/store", { method: "POST", body: payload })
      );
    },

    /** GET /api/sheets/read — Cached exports and recent records */
    readSheets: function () {
      return unwrap(request("/api/sheets/read", { method: "GET" }));
    },

    /**
     * Low-level request helper for custom endpoints or debugging.
     * @param {string} path
     * @param {RequestInit} options
     */
    raw: function (path, options) {
      return request(path, options);
    },
  };

  global.FinWiseAPI = FinWiseAPI;
})(typeof window !== "undefined" ? window : global);
