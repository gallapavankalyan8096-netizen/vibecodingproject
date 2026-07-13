/**
 * FinWise AI — Form Validation
 * Client-side validators aligned with backend business rules (utils.py / config.py).
 */
(function (global) {
  "use strict";

  /** Business rule constants — mirror backend config.py */
  var RULES = {
    MIN_AGE: 21,
    MAX_AGE: 60,
    MIN_INCOME: 25000,
    MIN_CREDIT_SCORE: 650,
    CREDIT_MIN: 300,
    CREDIT_MAX: 900,
    MAX_EMI_RATIO: 0.5,
    MIN_LOAN_AMOUNT: 10000,
    MAX_LOAN_AMOUNT: 50000000,
    MIN_TENURE: 6,
    MAX_TENURE: 360,
    MIN_INTEREST: 0,
    MAX_INTEREST: 36,
    MIN_PASSWORD: 6,
  };

  var EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  var PHONE_REGEX = /^[6-9]\d{9}$/;

  /**
   * Validation result helper.
   * @param {boolean} valid
   * @param {string} [message]
   * @returns {{valid: boolean, message: string}}
   */
  function result(valid, message) {
    return { valid: !!valid, message: message || "" };
  }

  /**
   * Parse numeric input safely.
   * @param {*} value
   * @returns {number}
   */
  function toNumber(value) {
    if (value === "" || value == null) return NaN;
    var num = Number(String(value).replace(/,/g, ""));
    return num;
  }

  /** @type {Object} Form validation API */
  var FormValidation = {
    RULES: RULES,

    // ─── Field Validators ───────────────────────────────────────────────────

    /** Validate age (21–60) */
    age: function (value) {
      var age = parseInt(value, 10);
      if (isNaN(age)) return result(false, "Age is required");
      if (age < RULES.MIN_AGE) {
        return result(false, "Minimum age is " + RULES.MIN_AGE + " years");
      }
      if (age > RULES.MAX_AGE) {
        return result(false, "Maximum age is " + RULES.MAX_AGE + " years");
      }
      return result(true);
    },

    /** Validate monthly income (≥ ₹25,000) */
    income: function (value) {
      var income = toNumber(value);
      if (isNaN(income)) return result(false, "Income is required");
      if (income < RULES.MIN_INCOME) {
        return result(
          false,
          "Minimum income required is ₹" + RULES.MIN_INCOME.toLocaleString("en-IN")
        );
      }
      return result(true);
    },

    /** Validate loan amount */
    loanAmount: function (value) {
      var amount = toNumber(value);
      if (isNaN(amount)) return result(false, "Loan amount is required");
      if (amount < RULES.MIN_LOAN_AMOUNT) {
        return result(
          false,
          "Minimum loan amount is ₹" + RULES.MIN_LOAN_AMOUNT.toLocaleString("en-IN")
        );
      }
      if (amount > RULES.MAX_LOAN_AMOUNT) {
        return result(false, "Loan amount exceeds maximum limit");
      }
      return result(true);
    },

    /** Validate annual interest rate (0–36%) */
    interestRate: function (value) {
      var rate = toNumber(value);
      if (isNaN(rate)) return result(false, "Interest rate is required");
      if (rate < RULES.MIN_INTEREST || rate > RULES.MAX_INTEREST) {
        return result(false, "Interest rate must be between 0% and 36%");
      }
      return result(true);
    },

    /** Validate credit score (300–900) */
    creditScore: function (value) {
      var score = parseInt(value, 10);
      if (isNaN(score)) return result(false, "Credit score is required");
      if (score < RULES.CREDIT_MIN || score > RULES.CREDIT_MAX) {
        return result(
          false,
          "Credit score must be between " + RULES.CREDIT_MIN + " and " + RULES.CREDIT_MAX
        );
      }
      return result(true);
    },

    /** Validate loan tenure in months */
    tenure: function (value) {
      var months = parseInt(value, 10);
      if (isNaN(months)) return result(false, "Tenure is required");
      if (months < RULES.MIN_TENURE || months > RULES.MAX_TENURE) {
        return result(
          false,
          "Tenure must be between " + RULES.MIN_TENURE + " and " + RULES.MAX_TENURE + " months"
        );
      }
      return result(true);
    },

    /**
     * Validate EMI affordability against income.
     * @param {number} emi - Proposed monthly EMI
     * @param {number} income - Monthly income
     * @param {number} [existingEmi=0] - Existing EMI obligations
     */
    emi: function (emi, income, existingEmi) {
      var emiVal = toNumber(emi);
      var incomeVal = toNumber(income);
      var existing = toNumber(existingEmi) || 0;

      if (isNaN(emiVal) || emiVal <= 0) {
        return result(false, "Invalid EMI amount");
      }
      if (isNaN(incomeVal) || incomeVal <= 0) {
        return result(false, "Income is required to validate EMI");
      }

      var ratio = (emiVal + existing) / incomeVal;
      if (ratio >= RULES.MAX_EMI_RATIO) {
        return result(
          false,
          "EMI-to-income ratio " +
            (ratio * 100).toFixed(1) +
            "% exceeds " +
            RULES.MAX_EMI_RATIO * 100 +
            "% limit"
        );
      }
      return result(true);
    },

    /** Validate email format */
    email: function (value) {
      var email = (value || "").trim().toLowerCase();
      if (!email) return result(false, "Email is required");
      if (!EMAIL_REGEX.test(email)) return result(false, "Invalid email address");
      return result(true);
    },

    /** Validate Indian 10-digit mobile number */
    phone: function (value) {
      var cleaned = String(value || "").replace(/\D/g, "");
      if (!cleaned) return result(false, "Phone number is required");
      if (!PHONE_REGEX.test(cleaned)) {
        return result(false, "Enter a valid 10-digit mobile number");
      }
      return result(true);
    },

    /** Validate password (min 6 chars) */
    password: function (value) {
      var pwd = value || "";
      if (!pwd) return result(false, "Password is required");
      if (pwd.length < RULES.MIN_PASSWORD) {
        return result(false, "Password must be at least " + RULES.MIN_PASSWORD + " characters");
      }
      return result(true);
    },

    /** Validate name (min 2 chars) */
    name: function (value) {
      var name = (value || "").trim();
      if (name.length < 2) return result(false, "Name must be at least 2 characters");
      return result(true);
    },

    /** Validate expenses do not exceed income */
    expenses: function (expenses, income) {
      var exp = toNumber(expenses);
      var inc = toNumber(income);
      if (isNaN(exp)) return result(false, "Expenses are required");
      if (exp < 0) return result(false, "Expenses cannot be negative");
      if (!isNaN(inc) && exp >= inc) {
        return result(false, "Expenses cannot exceed or equal income");
      }
      return result(true);
    },

    // ─── Form Helpers ───────────────────────────────────────────────────────

    /**
     * Validate multiple fields and return aggregated result.
     * @param {Array<{validator: Function, value: *, args?: Array, field?: string}>} checks
     * @returns {{valid: boolean, errors: Object<string, string>}}
     */
    validateAll: function (checks) {
      var errors = {};
      var valid = true;

      checks.forEach(function (check) {
        var args = [check.value].concat(check.args || []);
        var res = check.validator.apply(FormValidation, args);
        if (!res.valid) {
          valid = false;
          if (check.field) {
            errors[check.field] = res.message;
          }
        }
      });

      return { valid: valid, errors: errors };
    },

    /**
     * Attach live validation to a form.
     * @param {HTMLFormElement|string} form
     * @param {Object<string, Function>} fieldValidators - Map of input name → validator fn
     */
    attachToForm: function (form, fieldValidators) {
      var el = typeof form === "string" ? document.querySelector(form) : form;
      if (!el) return;

      Object.keys(fieldValidators).forEach(function (name) {
        var input = el.querySelector('[name="' + name + '"]');
        if (!input) return;

        var validator = fieldValidators[name];

        function validateField() {
          var res = validator(input.value);
          FormValidation.showFieldError(input, res.valid ? "" : res.message);
          return res.valid;
        }

        input.addEventListener("blur", validateField);
        input.addEventListener("input", function () {
          if (input.classList.contains("is-invalid")) {
            validateField();
          }
        });
      });

      el.addEventListener("submit", function (e) {
        var allValid = true;
        Object.keys(fieldValidators).forEach(function (name) {
          var input = el.querySelector('[name="' + name + '"]');
          if (!input) return;
          var res = fieldValidators[name](input.value);
          FormValidation.showFieldError(input, res.valid ? "" : res.message);
          if (!res.valid) allValid = false;
        });
        if (!allValid) {
          e.preventDefault();
          if (global.Toast) {
            global.Toast.show("Please fix the highlighted fields", "warning");
          }
        }
      });
    },

    /**
     * Show or clear inline field error message.
     * @param {HTMLElement} input
     * @param {string} message - Empty string clears error
     */
    showFieldError: function (input, message) {
      if (!input) return;

      var feedback =
        input.parentElement.querySelector(".invalid-feedback") ||
        input.nextElementSibling;

      if (message) {
        input.classList.add("is-invalid");
        input.classList.remove("is-valid");
        input.setAttribute("aria-invalid", "true");

        if (feedback && feedback.classList.contains("invalid-feedback")) {
          feedback.textContent = message;
        } else {
          var span = document.createElement("div");
          span.className = "invalid-feedback";
          span.textContent = message;
          input.parentElement.appendChild(span);
        }
      } else {
        input.classList.remove("is-invalid");
        input.classList.add("is-valid");
        input.removeAttribute("aria-invalid");
        if (feedback && feedback.classList.contains("invalid-feedback")) {
          feedback.textContent = "";
        }
      }
    },

    /**
     * Validate complete loan eligibility form payload.
     * @param {Object} data
     * @returns {{valid: boolean, errors: Object}}
     */
    validateLoanForm: function (data) {
      return FormValidation.validateAll([
        { field: "age", validator: FormValidation.age, value: data.age },
        { field: "income", validator: FormValidation.income, value: data.income },
        {
          field: "credit_score",
          validator: FormValidation.creditScore,
          value: data.credit_score,
        },
        {
          field: "loan_amount",
          validator: FormValidation.loanAmount,
          value: data.loan_amount,
        },
        {
          field: "tenure_months",
          validator: FormValidation.tenure,
          value: data.tenure_months,
        },
        {
          field: "interest_rate",
          validator: FormValidation.interestRate,
          value: data.interest_rate,
        },
      ]);
    },

    /**
     * Validate registration form fields.
     * @param {Object} data
     * @returns {{valid: boolean, errors: Object}}
     */
    validateRegisterForm: function (data) {
      return FormValidation.validateAll([
        { field: "name", validator: FormValidation.name, value: data.name },
        { field: "email", validator: FormValidation.email, value: data.email },
        { field: "phone", validator: FormValidation.phone, value: data.phone },
        { field: "password", validator: FormValidation.password, value: data.password },
      ]);
    },
  };

  global.FormValidation = FormValidation;
})(typeof window !== "undefined" ? window : global);
