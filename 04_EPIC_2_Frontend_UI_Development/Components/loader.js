/**
 * FinWise AI — Page Loader Component
 * Full-screen loading overlay synced with FinWiseAPI loading state.
 */
(function (global) {
  "use strict";

  var LOADER_ID = "finwise-page-loader";
  var _overlay = null;
  var _messageEl = null;
  var _visible = false;
  var _message = "Loading…";

  /**
   * Create loader DOM if not present in HTML.
   * @returns {HTMLElement}
   */
  function ensureLoader() {
    if (_overlay) return _overlay;

    _overlay = document.getElementById(LOADER_ID);
    if (_overlay) {
      _messageEl = _overlay.querySelector(".loader-message");
      return _overlay;
    }

    _overlay = document.createElement("div");
    _overlay.id = LOADER_ID;
    _overlay.className = "finwise-page-loader";
    _overlay.setAttribute("role", "status");
    _overlay.setAttribute("aria-live", "polite");
    _overlay.setAttribute("aria-busy", "false");
    _overlay.hidden = true;

    _overlay.innerHTML =
      '<div class="loader-backdrop"></div>' +
      '<div class="loader-content">' +
      '<div class="loader-spinner" aria-hidden="true"></div>' +
      '<p class="loader-message">' +
      escapeHtml(_message) +
      "</p>" +
      "</div>";

    _messageEl = _overlay.querySelector(".loader-message");
    document.body.appendChild(_overlay);
    return _overlay;
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  /** @type {Object} Page loader API */
  var PageLoader = {
    /**
     * Initialize loader element and optional custom message.
     * @param {string} [defaultMessage]
     */
    init: function (defaultMessage) {
      if (defaultMessage) _message = defaultMessage;
      ensureLoader();
    },

    /**
     * Show loading overlay.
     * @param {string} [message] - Optional status message
     */
    show: function (message) {
      ensureLoader();
      if (message) {
        _message = message;
        if (_messageEl) _messageEl.textContent = message;
      } else if (_messageEl) {
        _messageEl.textContent = _message;
      }

      _visible = true;
      _overlay.hidden = false;
      _overlay.classList.add("visible");
      _overlay.setAttribute("aria-busy", "true");
      document.body.classList.add("loading");
    },

    /** Hide loading overlay */
    hide: function () {
      if (!_overlay) return;
      _visible = false;
      _overlay.classList.remove("visible");
      _overlay.setAttribute("aria-busy", "false");
      document.body.classList.remove("loading");

      // Delay hiding for smooth fade-out transition
      setTimeout(function () {
        if (!_visible && _overlay) {
          _overlay.hidden = true;
        }
      }, 300);
    },

    /**
     * Update message while loader is visible.
     * @param {string} message
     */
    setMessage: function (message) {
      _message = message || _message;
      if (_messageEl) _messageEl.textContent = _message;
    },

    /** @returns {boolean} Whether loader is currently visible */
    isVisible: function () {
      return _visible;
    },

    /**
     * Wrap an async function with loader show/hide.
     * @param {Function} fn - Async function to execute
     * @param {string} [message]
     * @returns {Promise<*>}
     */
    wrap: async function (fn, message) {
      PageLoader.show(message);
      try {
        return await fn();
      } finally {
        PageLoader.hide();
      }
    },
  };

  global.PageLoader = PageLoader;
})(typeof window !== "undefined" ? window : global);
