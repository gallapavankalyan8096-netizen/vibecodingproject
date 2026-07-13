# FinWise AI — References

Curated list of official documentation, libraries, standards, and learning resources used in the FinWise AI project.

---

## Official Documentation

### Python & Flask

| Resource | URL | Used For |
|----------|-----|----------|
| Python Documentation | https://docs.python.org/3/ | Language reference |
| Flask Documentation | https://flask.palletsprojects.com/ | Web framework, routing, sessions |
| Flask-CORS | https://flask-cors.readthedocs.io/ | Cross-origin configuration |
| python-dotenv | https://pypi.org/project/python-dotenv/ | Environment variable loading |
| Gunicorn | https://docs.gunicorn.org/ | Production WSGI server |
| pytest | https://docs.pytest.org/ | API functional testing |

### Frontend Web Standards

| Resource | URL | Used For |
|----------|-----|----------|
| MDN Web Docs — HTML | https://developer.mozilla.org/en-US/docs/Web/HTML | Semantic markup |
| MDN Web Docs — CSS | https://developer.mozilla.org/en-US/docs/Web/CSS | Layout, glassmorphism, responsive design |
| MDN Web Docs — JavaScript | https://developer.mozilla.org/en-US/docs/Web/JavaScript | Client logic, Fetch API |
| MDN — Fetch API | https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API | REST API client |
| MDN — backdrop-filter | https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter | Glassmorphism effects |
| W3C — Responsive Design | https://www.w3.org/TR/css-mediaqueries-3/ | Media query breakpoints |

### External APIs

| Resource | URL | Used For |
|----------|-----|----------|
| Anthropic API Documentation | https://docs.anthropic.com/ | Claude AI integration |
| Anthropic Messages API | https://docs.anthropic.com/en/api/messages | `/api/ai/advice` endpoint |
| Google Apps Script | https://developers.google.com/apps-script | Sheets webhook handler |
| Google Sheets API Overview | https://developers.google.com/sheets/api | Spreadsheet integration concepts |

---

## UI Libraries & Assets

| Resource | URL | Used For |
|----------|-----|----------|
| Font Awesome 6 | https://fontawesome.com/ | Icons across all pages |
| Google Fonts — Inter | https://fonts.google.com/specimen/Inter | Primary typeface |
| CDN — cdnjs (Font Awesome) | https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/ | Icon stylesheet delivery |

---

## Financial Concepts & Formulas

| Concept | Reference | Implementation |
|---------|-----------|----------------|
| EMI (Reducing Balance) | Standard amortization formula: `EMI = P × r × (1+r)^n / ((1+r)^n - 1)` | `utils.py`, `financial-engine.js` |
| EMI-to-Income Ratio | Banking standard: total EMI / gross monthly income | `check_loan_eligibility()` |
| Credit Score Bands | FICO-inspired ranges adapted for Indian context (300–900) | `config.py` `CREDIT_BANDS` |
| CIBIL Score Range | TransUnion CIBIL: 300–900 | Credit analyzer validation |
| Indian Currency Formatting | `en-IN` locale with ₹ symbol | `financial-engine.js` |

### EMI Formula Reference

```
Where:
  P = Principal loan amount
  r = Monthly interest rate (annual_rate / 12 / 100)
  n = Tenure in months

EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)

Special case (r = 0):
  EMI = P / n
```

---

## Design References

| Concept | Reference | Application |
|---------|-----------|-------------|
| Glassmorphism | https://uxdesign.cc/glassmorphism-in-user-interfaces-1f39bb1308c9 | `glassmorphism.css` |
| Dark Mode UI | Material Design dark theme principles | `data-theme="dark"` |
| Financial Dashboard UX | Nielsen Norman Group — Dashboard Design | Dashboard layout and stat cards |
| Form Validation UX | WCAG 2.1 input error guidelines | `validation.js`, inline error messages |

---

## Security References

| Topic | Reference | Application |
|-------|-----------|-------------|
| OWASP Session Management | https://owasp.org/www-project-web-security-testing-guide/ | HTTPOnly, SameSite cookies |
| Password Hashing | Python `hashlib` SHA-256 with salt | `utils.py` `hash_password()` |
| Environment Secrets | 12-Factor App — Config | `.env` file, never commit secrets |
| CORS Best Practices | MDN CORS guide | Restrict origins in production |

---

## Project Management & Methodology

| Resource | Description |
|----------|-------------|
| Agile EPIC Structure | Project organized into 8 EPICs (Pre-requisites through Conclusion) |
| User Story Format | "As a [user], I want [feature], so that [benefit]" |
| Definition of Done | Feature complete, API tested, responsive, documented |

---

## Testing References

| Resource | URL | Used For |
|----------|-----|----------|
| pytest Flask Testing | https://flask.palletsprojects.com/en/latest/testing/ | `test_api.py` fixtures |
| Responsive Design Testing | Chrome DevTools Device Mode | `RESPONSIVE_TEST_PLAN.md` |
| REST API Testing | Postman / curl documentation | Manual endpoint verification |

---

## Deployment References

| Platform | Resource | Notes |
|----------|----------|-------|
| Heroku | https://devcenter.heroku.com/articles/getting-started-with-python | Procfile included |
| Gunicorn Deployment | https://docs.gunicorn.org/en/stable/deploy.html | Production server config |
| Environment Variables | https://12factor.net/config | `.env` pattern |

---

## Indian Financial Context

| Topic | Reference |
|-------|-----------|
| RBI Lending Guidelines | Reserve Bank of India — fair practices code for lenders |
| Income Tax Slabs | Union Budget FY 2025-26 (for savings advice context) |
| Indian Phone Format | 10-digit mobile starting with 6–9 |
| Currency | Indian Rupee (INR, ₹) |

---

## Code Style References

| Language | Standard |
|----------|----------|
| Python | PEP 8 — Style Guide for Python Code |
| JavaScript | ES6+ with IIFE module pattern |
| CSS | BEM-inspired naming, CSS custom properties |
| JSON | UTF-8 encoding, 2-space indentation |

---

## Related Project Documentation

| Document | Path |
|----------|------|
| Main README | [../README.md](../README.md) |
| Tech Stack | [../../03_EPIC_1_Project_Planning_Architecture_Setup/Technology%20Stack%20Selection/TECH_STACK.md](../../03_EPIC_1_Project_Planning_Architecture_Setup/Technology%20Stack%20Selection/TECH_STACK.md) |
| Architecture | [../../02_Project_Workflow/Architecture%20Diagram/ARCHITECTURE.md](../../02_Project_Workflow/Architecture%20Diagram/ARCHITECTURE.md) |
| Google Sheets Setup | [../../06_EPIC_4_Client_Logic_Integration/Google%20Sheets%20Integration/sheets-auth.md](../../06_EPIC_4_Client_Logic_Integration/Google%20Sheets%20Integration/sheets-auth.md) |
| API Documentation | [../../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md](../../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md) |

---

## Version History

| Date | Update |
|------|--------|
| January 2026 | Initial project development |
| July 2026 | Documentation consolidation and API completion |
