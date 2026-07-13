/**
 * FinWise AI — Navbar Component
 * Responsive navigation with auth-aware links and theme toggle.
 */
(function (global) {
  "use strict";

  var _container = null;
  var _user = null;

  /** Default navigation links for authenticated users */
  var AUTH_LINKS = [
    { href: "/pages/dashboard.html", label: "Dashboard", icon: "fa-chart-line" },
    { href: "/pages/history.html", label: "History", icon: "fa-clock-rotate-left" },
    { href: "/pages/profile.html", label: "Profile", icon: "fa-user" },
  ];

  /** Links shown to guests */
  var GUEST_LINKS = [
    { href: "/pages/index.html", label: "Home", icon: "fa-house" },
    { href: "/pages/login.html", label: "Login", icon: "fa-right-to-bracket" },
    { href: "/pages/register.html", label: "Register", icon: "fa-user-plus" },
  ];

  /**
   * Determine if a nav href matches current page.
   * @param {string} href
   * @returns {boolean}
   */
  function isActive(href) {
    var path = (global.location.pathname || "").toLowerCase();
    return path.indexOf(href.toLowerCase().replace("/pages/", "")) !== -1;
  }

  /**
   * Build nav link HTML.
   * @param {Object} link
   * @returns {string}
   */
  function linkHtml(link) {
    var active = isActive(link.href) ? " active" : "";
    var icon = link.icon
      ? '<i class="fas ' + link.icon + ' nav-icon" aria-hidden="true"></i> '
      : "";
    return (
      '<a href="' +
      link.href +
      '" class="nav-link' +
      active +
      '">' +
      icon +
      escapeHtml(link.label) +
      "</a>"
    );
  }

  /**
   * Render navbar into container or [data-navbar] element.
   * @param {Object|null} user - Authenticated user or null for guest
   */
  function render(user) {
    _user = user;
    var target = _container || document.querySelector("[data-navbar]");
    if (!target) return;

    var links = user ? AUTH_LINKS : GUEST_LINKS;
    var navLinks = links.map(linkHtml).join("");

    var userSection = user
      ? '<div class="nav-user">' +
        '<span class="nav-avatar" aria-hidden="true">' +
        (global.FinWiseApp ? global.FinWiseApp.getInitials(user.name) : "?") +
        "</span>" +
        '<span class="nav-user-name">' +
        escapeHtml(user.name || "User") +
        "</span>" +
        '<button type="button" class="nav-logout" data-action="logout" aria-label="Log out">' +
        '<i class="fas fa-sign-out-alt" aria-hidden="true"></i>' +
        "</button>" +
        "</div>"
      : "";

    target.innerHTML =
      '<nav class="finwise-navbar" role="navigation" aria-label="Main navigation">' +
      '<div class="navbar-brand">' +
      '<a href="/pages/index.html" class="brand-link">' +
      '<img src="/assets/logo.svg" alt="" class="brand-logo" onerror="this.style.display=\'none\'">' +
      "<span>FinWise AI</span>" +
      "</a>" +
      "</div>" +
      '<button type="button" class="navbar-toggle" data-nav-toggle aria-expanded="false" aria-label="Toggle menu">' +
      '<span class="toggle-bar"></span>' +
      '<span class="toggle-bar"></span>' +
      '<span class="toggle-bar"></span>' +
      "</button>" +
      '<div class="navbar-menu" data-nav-menu>' +
      '<div class="navbar-links">' +
      navLinks +
      "</div>" +
      '<div class="navbar-actions">' +
      '<button type="button" class="theme-toggle" data-theme-toggle aria-label="Toggle theme">' +
      '<i class="fas fa-moon" aria-hidden="true"></i>' +
      "</button>" +
      userSection +
      "</div>" +
      "</div>" +
      "</nav>";

    bindToggle(target);
  }

  /**
   * Mobile menu toggle handler.
   * @param {HTMLElement} root
   */
  function bindToggle(root) {
    var toggle = root.querySelector("[data-nav-toggle]");
    var menu = root.querySelector("[data-nav-menu]");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", expanded ? "false" : "true");
      menu.classList.toggle("open", !expanded);
      document.body.classList.toggle("nav-open", !expanded);
    });

    // Close menu when a link is clicked (mobile)
    menu.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        menu.classList.remove("open");
        document.body.classList.remove("nav-open");
      });
    });
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  /** @type {Object} Navbar component */
  var Navbar = {
    /**
     * Initialize navbar — finds [data-navbar] and renders guest state.
     * @param {HTMLElement|string} [container]
     */
    init: function (container) {
      _container =
        typeof container === "string"
          ? document.querySelector(container)
          : container || document.querySelector("[data-navbar]");
      render(null);
    },

    render: render,

    /** Update nav links dynamically */
    setLinks: function (authLinks, guestLinks) {
      if (authLinks) AUTH_LINKS = authLinks;
      if (guestLinks) GUEST_LINKS = guestLinks;
      render(_user);
    },

    getUser: function () {
      return _user;
    },
  };

  global.Navbar = Navbar;
})(typeof window !== "undefined" ? window : global);
