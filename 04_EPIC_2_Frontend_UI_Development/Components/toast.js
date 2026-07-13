/**
 * FinWise AI — Toast Notification Component
 * Non-blocking user feedback for success, error, warning, and info messages.
 */
(function (global) {
  "use strict";

  var CONTAINER_ID = "finwise-toast-container";
  var DEFAULT_DURATION = 4000;
  var _container = null;
  var _queue = [];

  /** Icon classes per toast type */
  var ICONS = {
    success: "fa-circle-check",
    error: "fa-circle-xmark",
    warning: "fa-triangle-exclamation",
    info: "fa-circle-info",
  };

  /**
   * Ensure toast container exists in DOM.
   * @returns {HTMLElement}
   */
  function ensureContainer() {
    if (_container) return _container;

    _container = document.getElementById(CONTAINER_ID);
    if (_container) return _container;

    _container = document.createElement("div");
    _container.id = CONTAINER_ID;
    _container.className = "finwise-toast-container";
    _container.setAttribute("aria-live", "polite");
    _container.setAttribute("aria-relevant", "additions");
    document.body.appendChild(_container);
    return _container;
  }

  /**
   * Create a single toast element.
   * @param {string} message
   * @param {string} type
   * @returns {HTMLElement}
   */
  function createToast(message, type) {
    var toastType = ICONS[type] ? type : "info";
    var toast = document.createElement("div");
    toast.className = "finwise-toast toast-" + toastType;
    toast.setAttribute("role", toastType === "error" ? "alert" : "status");

    toast.innerHTML =
      '<i class="fas ' +
      ICONS[toastType] +
      ' toast-icon" aria-hidden="true"></i>' +
      '<span class="toast-message">' +
      escapeHtml(message) +
      "</span>" +
      '<button type="button" class="toast-close" aria-label="Dismiss notification">&times;</button>';

    return toast;
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  /**
   * Remove toast with exit animation.
   * @param {HTMLElement} toast
   */
  function dismissToast(toast) {
    if (!toast || toast.classList.contains("dismissing")) return;
    toast.classList.add("dismissing");

    setTimeout(function () {
      if (toast.parentElement) {
        toast.parentElement.removeChild(toast);
      }
      processQueue();
    }, 300);
  }

  /**
   * Process queued toasts when container has capacity.
   */
  function processQueue() {
    if (!_container || _queue.length === 0) return;
    if (_container.children.length >= 5) return;

    var next = _queue.shift();
    if (next) {
      displayToast(next.message, next.type, next.duration);
    }
  }

  /**
   * Display toast immediately or queue if at capacity.
   * @param {string} message
   * @param {string} type
   * @param {number} duration
   */
  function displayToast(message, type, duration) {
    ensureContainer();

    if (_container.children.length >= 5) {
      _queue.push({ message: message, type: type, duration: duration });
      return;
    }

    var toast = createToast(message, type);
    _container.appendChild(toast);

    // Trigger enter animation on next frame
    requestAnimationFrame(function () {
      toast.classList.add("visible");
    });

    var closeBtn = toast.querySelector(".toast-close");
    closeBtn.addEventListener("click", function () {
      dismissToast(toast);
    });

    var timeout = duration > 0 ? duration : DEFAULT_DURATION;
    if (timeout > 0) {
      setTimeout(function () {
        dismissToast(toast);
      }, timeout);
    }
  }

  /** @type {Object} Toast notification API */
  var Toast = {
    /** Initialize toast container */
    init: function () {
      ensureContainer();
    },

    /**
     * Show a toast notification.
     * @param {string} message
     * @param {"success"|"error"|"warning"|"info"} [type="info"]
     * @param {number} [duration=4000] - ms; 0 = persistent until dismissed
     */
    show: function (message, type, duration) {
      if (!message) return;
      displayToast(message, type || "info", duration != null ? duration : DEFAULT_DURATION);
    },

    success: function (message, duration) {
      Toast.show(message, "success", duration);
    },

    error: function (message, duration) {
      Toast.show(message, "error", duration != null ? duration : 6000);
    },

    warning: function (message, duration) {
      Toast.show(message, "warning", duration);
    },

    info: function (message, duration) {
      Toast.show(message, "info", duration);
    },

    /** Dismiss all visible toasts and clear queue */
    dismissAll: function () {
      _queue = [];
      if (_container) {
        Array.from(_container.children).forEach(dismissToast);
      }
    },
  };

  global.Toast = Toast;

  // Backward-compatible alias used in some legacy pages
  global.FinWiseToast = Toast;
})(typeof window !== "undefined" ? window : global);
