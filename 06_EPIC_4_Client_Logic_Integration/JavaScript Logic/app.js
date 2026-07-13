/**
 * FinWise AI — Application Bootstrap
 * Main initialization: theme, page loader, auth guard, and global event wiring.
 */
(function (global) {
  "use strict";

  var STORAGE_KEYS = {
    THEME: "finwise_theme",
    USER: "finwise_user_cache",
  };

  /** Pages that require an authenticated session */
  var PROTECTED_PATHS = [
    "/pages/dashboard.html",
    "/pages/profile.html",
    "/pages/history.html",
    "/pages/result.html",
  ];

  /** Pages only for guests (redirect if already logged in) */
  var GUEST_ONLY_PATHS = ["/pages/login.html", "/pages/register.html"];

  var _currentUser = null;
  var _initialized = false;

  /**
   * Read cached user from sessionStorage (non-sensitive display fields only).
   * @returns {Object|null}
   */
  function loadCachedUser() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Persist safe user fields for quick UI hydration.
   * @param {Object|null} user
   */
  function cacheUser(user) {
    if (user) {
      sessionStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.USER);
    }
    _currentUser = user;
  }

  /**
   * Apply light or dark theme to document root.
   * @param {"light"|"dark"} theme
   */
  function applyTheme(theme) {
    var resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);
    document.body.classList.toggle("theme-dark", resolved === "dark");
    document.body.classList.toggle("theme-light", resolved === "light");
    localStorage.setItem(STORAGE_KEYS.THEME, resolved);

    var toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) {
      toggle.setAttribute("aria-pressed", resolved === "dark" ? "true" : "false");
      toggle.setAttribute(
        "title",
        resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  /**
   * Toggle between light and dark themes.
   */
  function toggleTheme() {
    var current = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  /**
   * Initialize theme from saved preference or system setting.
   */
  function initTheme() {
    var saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
      return;
    }
    var prefersDark =
      global.matchMedia &&
      global.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  /**
   * Wire theme toggle buttons and listen for system preference changes.
   */
  function setupThemeControls() {
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", toggleTheme);
    });

    if (global.matchMedia) {
      global
        .matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", function (e) {
          if (!localStorage.getItem(STORAGE_KEYS.THEME)) {
            applyTheme(e.matches ? "dark" : "light");
          }
        });
    }
  }

  /**
   * Show global page loader during API activity.
   */
  function setupLoaderIntegration() {
    if (!global.FinWiseAPI) return;

    global.FinWiseAPI.onLoadingChange(function (isLoading) {
      if (global.PageLoader) {
        if (isLoading) {
          global.PageLoader.show();
        } else {
          global.PageLoader.hide();
        }
      }
    });
  }

  /**
   * Returns current pathname relative to origin.
   * @returns {string}
   */
  function currentPath() {
    return (global.location.pathname || "").toLowerCase();
  }

  /**
   * Redirect helper preserving query string when needed.
   * @param {string} url
   */
  function redirect(url) {
    global.location.href = url;
  }

  /**
   * Verify session with backend and enforce route guards.
   * @returns {Promise<Object|null>}
   */
  async function checkAuth() {
    var path = currentPath();
    var needsAuth = PROTECTED_PATHS.some(function (p) {
      return path.indexOf(p.toLowerCase()) !== -1;
    });
    var guestOnly = GUEST_ONLY_PATHS.some(function (p) {
      return path.indexOf(p.toLowerCase()) !== -1;
    });

    _currentUser = loadCachedUser();

    if (!global.FinWiseAPI) {
      if (needsAuth && !_currentUser) {
        redirect("/pages/login.html");
      }
      return _currentUser;
    }

    try {
      var user = await global.FinWiseAPI.me();
      cacheUser(user);

      if (guestOnly) {
        redirect("/pages/dashboard.html");
        return user;
      }

      if (global.Navbar && typeof global.Navbar.render === "function") {
        global.Navbar.render(user);
      }

      return user;
    } catch (err) {
      cacheUser(null);

      if (needsAuth) {
        if (global.Toast) {
          global.Toast.show("Please sign in to continue", "warning");
        }
        redirect("/pages/login.html?redirect=" + encodeURIComponent(path));
        return null;
      }

      if (global.Navbar && typeof global.Navbar.render === "function") {
        global.Navbar.render(null);
      }

      return null;
    }
  }

  /**
   * Hide initial HTML splash loader once DOM and auth check complete.
   */
  function hideBootLoader() {
    var boot = document.getElementById("app-boot-loader");
    if (boot) {
      boot.classList.add("hidden");
      setTimeout(function () {
        boot.remove();
      }, 400);
    }
    document.body.classList.add("app-ready");
  }

  /**
   * Register global logout handler for navbar and profile pages.
   */
  function setupLogoutHandler() {
    document.addEventListener("click", function (e) {
      var target = e.target.closest("[data-action='logout']");
      if (!target) return;
      e.preventDefault();

      var doLogout = async function () {
        try {
          if (global.FinWiseAPI) {
            await global.FinWiseAPI.logout();
          }
        } catch (err) {
          /* Session may already be cleared */
        }
        cacheUser(null);
        if (global.Toast) {
          global.Toast.show("Logged out successfully", "success");
        }
        redirect("/pages/login.html");
      };

      doLogout();
    });
  }

  /**
   * Initialize dashboard module when on dashboard page.
   */
  function initPageModules() {
    var path = currentPath();
    if (
      path.indexOf("dashboard") !== -1 &&
      global.DashboardUI &&
      typeof global.DashboardUI.init === "function"
    ) {
      global.DashboardUI.init(_currentUser);
    }
  }

  /**
   * Main application entry point — call once on DOMContentLoaded.
   */
  async function init() {
    if (_initialized) return;
    _initialized = true;

    initTheme();
    setupThemeControls();
    setupLoaderIntegration();
    setupLogoutHandler();

    if (global.PageLoader) {
      global.PageLoader.init();
    }

    if (global.Toast) {
      global.Toast.init();
    }

    if (global.Navbar) {
      global.Navbar.init();
    }

    await checkAuth();
    initPageModules();
    hideBootLoader();
  }

  /** @type {Object} FinWise App controller */
  var FinWiseApp = {
    init: init,
    getUser: function () {
      return _currentUser;
    },
    setUser: cacheUser,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    checkAuth: checkAuth,
    logout: async function () {
      try {
        if (global.FinWiseAPI) {
          await global.FinWiseAPI.logout();
        }
      } finally {
        cacheUser(null);
        redirect("/pages/login.html");
      }
    },
    requireAuth: function () {
      if (!_currentUser) {
        redirect("/pages/login.html");
        return null;
      }
      return _currentUser;
    },
    formatCurrency: function (amount) {
      var num = Number(amount) || 0;
      return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
    },
    formatDate: function (iso) {
      if (!iso) return "—";
      try {
        return new Date(iso).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      } catch (e) {
        return iso;
      }
    },
    getInitials: function (name) {
      if (!name) return "?";
      return name
        .split(" ")
        .map(function (part) {
          return part.charAt(0);
        })
        .join("")
        .slice(0, 2)
        .toUpperCase();
    },
  };

  global.FinWiseApp = FinWiseApp;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : global);
