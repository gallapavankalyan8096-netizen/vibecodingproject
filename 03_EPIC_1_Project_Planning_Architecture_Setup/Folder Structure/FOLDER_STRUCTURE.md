# FinWise AI — Folder Structure

Complete directory map for the FinWise AI project, organized by EPIC with file descriptions and navigation guide.

---

## Root Structure

```
project/
├── 01_Pre-requisites/
├── 02_Project_Workflow/
├── 03_EPIC_1_Project_Planning_Architecture_Setup/
├── 04_EPIC_2_Frontend_UI_Development/
├── 05_EPIC_3_Core_Financial_Feature_Development/
├── 06_EPIC_4_Client_Logic_Integration/
├── 07_EPIC_5_Testing_Deployment/
└── 08_Conclusion/
```

---

## 01_Pre-requisites/

Project setup, requirements, and reference documentation.

```
01_Pre-requisites/
├── README.md                          # Main project README
├── Environment Setup/
│   └── ENVIRONMENT_SETUP.md           # Dev environment configuration
├── Software Installation/
│   └── INSTALLATION_GUIDE.md          # Step-by-step install guide
├── Requirement Analysis/
│   └── REQUIREMENTS.md                  # Hardware, software, API requirements
└── References/
    └── REFERENCES.md                  # External docs and resources
```

---

## 02_Project_Workflow/

Architecture, process flows, timeline, and wireframes.

```
02_Project_Workflow/
├── README.md                          # Workflow overview
├── Architecture Diagram/
│   └── ARCHITECTURE.md                # System architecture (Mermaid)
├── Flowchart/
│   └── FLOWCHART.md                   # Process flowcharts
├── Timeline/
│   └── TIMELINE.md                    # Development timeline (Gantt)
└── Wireframes/
    └── WIREFRAMES.md                  # UI wireframe documentation
```

---

## 03_EPIC_1_Project_Planning_Architecture_Setup/

Planning documents, scope, tech stack, and specifications.

```
03_EPIC_1_Project_Planning_Architecture_Setup/
├── README.md                          # EPIC 1 overview
├── Define Project Scope & Workflow/
│   └── PROJECT_SCOPE.md               # Scope, objectives, boundaries
├── Folder Structure/
│   └── FOLDER_STRUCTURE.md            # This document
├── Technology Stack Selection/
│   └── TECH_STACK.md                  # Technology decisions
└── Documentation/
    └── REQUIREMENTS_SPECIFICATION.md  # Formal requirements spec
```

---

## 04_EPIC_2_Frontend_UI_Development/

All frontend UI code — pages, design system, components, and dashboard.

```
04_EPIC_2_Frontend_UI_Development/
├── Glassmorphism Design/
│   ├── glassmorphism.css              # Glass card effects, blur, borders
│   └── style.css                      # Core layout, typography, colors
├── Responsive Frontend Development/
│   ├── index.html                     # Landing page
│   ├── login.html                     # Login page
│   ├── register.html                  # Registration page
│   ├── dashboard.html                 # Main dashboard (4 tool panels)
│   ├── responsive.css                 # Media query breakpoints
│   └── animations.css                 # Fade, slide, pulse animations
├── Dashboard UI/
│   ├── dashboard.css                  # Dashboard-specific styles
│   └── dashboard.js                   # Dashboard controller logic
├── Components/
│   ├── navbar.js                      # Navigation bar component
│   ├── toast.js                       # Toast notification system
│   ├── loader.js                      # Page boot loader
│   └── assets/
│       └── icons/
│           └── logo.svg               # FinWise AI logo
└── Forms/
    └── validation.js                  # Client-side form validation
```

### Key Frontend URLs (via Flask)

| Page | URL |
|------|-----|
| Landing | `/pages/index.html` |
| Login | `/pages/login.html` |
| Register | `/pages/register.html` |
| Dashboard | `/pages/dashboard.html` |

---

## 05_EPIC_3_Core_Financial_Feature_Development/

Financial calculation modules and feature-specific UI.

```
05_EPIC_3_Core_Financial_Feature_Development/
├── Financial Logic/
│   ├── financial-engine.js            # Core EMI, credit, eligibility engine
│   ├── validation-rules.js            # Input validation rules
│   └── sample-data.json               # Sample financial data
├── Loan Eligibility Checker/
│   ├── loan-eligibility.js            # Loan eligibility UI module
│   └── loan-eligibility.css           # Loan panel styles
├── Credit Score Analyzer/
│   ├── credit-analyzer.js             # Credit analysis UI module
│   └── credit-analyzer.css            # Credit panel styles
└── EMI Calculator/
    ├── emi-calculator.js              # EMI calculator UI module
    └── emi-calculator.css             # EMI panel styles
```

---

## 06_EPIC_4_Client_Logic_Integration/

Backend API, client integration, and external service connections.

```
06_EPIC_4_Client_Logic_Integration/
├── API Services/                        # ★ START SERVER HERE
│   ├── app.py                           # Flask entry point
│   ├── routes.py                        # REST API blueprint
│   ├── config.py                        # Configuration and constants
│   ├── utils.py                         # Business logic utilities
│   ├── requirements.txt                 # Python dependencies
│   ├── .env.example                     # Environment variable template
│   ├── API_DOCUMENTATION.md             # Full API reference
│   └── data/
│       ├── users.json                   # User accounts (incl. demo)
│       ├── loan_records.json            # Loan eligibility history
│       ├── credit_reports.json          # Credit analysis history
│       └── sample_sheet_data.json       # Sample Sheets export data
├── JavaScript Logic/
│   ├── api.js                           # FinWiseAPI REST client
│   └── app.js                           # Application bootstrap
├── Claude AI Integration/
│   ├── ai-service.js                    # AI advisor client service
│   └── prompt-templates.js              # Claude prompt templates
└── Google Sheets Integration/
    ├── sheets-service.js                # Sheets storage client
    └── sheets-auth.md                   # Sheets setup guide
```

### Server Start Command

```bash
cd "06_EPIC_4_Client_Logic_Integration/API Services"
pip install -r requirements.txt
python app.py
```

---

## 07_EPIC_5_Testing_Deployment/

Testing, deployment configuration, and version control guidelines.

```
07_EPIC_5_Testing_Deployment/
├── Functional Testing/
│   └── test_api.py                      # pytest API test suite
├── Responsive Testing/
│   └── RESPONSIVE_TEST_PLAN.md          # Cross-device test plan
├── Deployment/
│   ├── Procfile                         # Heroku/Gunicorn config
│   ├── requirements.txt                 # Production dependencies
│   └── .gitignore                       # Git ignore rules
└── GitHub/
    └── README.md                        # Commit structure guide
```

---

## 08_Conclusion/

Project summary and future roadmap.

```
08_Conclusion/
├── Final Report/
│   └── PROJECT_SUMMARY.md               # Complete project summary
└── Presentation/
    └── FUTURE_ENHANCEMENTS.md         # Roadmap and enhancements
```

---

## File Count Summary

| EPIC | Folders | Key Files |
|------|---------|-----------|
| 01 Pre-requisites | 4 | 5 documentation files |
| 02 Project Workflow | 4 | 5 documentation files |
| 03 EPIC 1 Planning | 4 | 5 documentation files |
| 04 EPIC 2 Frontend | 5 | 4 HTML, 6 CSS, 5 JS, 1 SVG |
| 05 EPIC 3 Financial | 4 | 6 JS, 3 CSS, 1 JSON |
| 06 EPIC 4 Integration | 4 | 4 Python, 5 JS, 4 JSON, 1 env |
| 07 EPIC 5 Testing | 4 | 1 Python test, 3 deployment |
| 08 Conclusion | 2 | 2 documentation files |

---

## Navigation Quick Reference

| I want to... | Go to... |
|--------------|----------|
| Start the server | `06_EPIC_4/.../API Services/` → `python app.py` |
| Edit the landing page | `04_EPIC_2/.../index.html` |
| Edit the dashboard | `04_EPIC_2/.../dashboard.html` + `Dashboard UI/dashboard.js` |
| Modify loan logic | `05_EPIC_3/.../financial-engine.js` + `API Services/utils.py` |
| Add API endpoint | `06_EPIC_4/.../routes.py` + `JavaScript Logic/api.js` |
| Change styles | `04_EPIC_2/.../Glassmorphism Design/` |
| Run tests | `07_EPIC_5/.../Functional Testing/test_api.py` |
| Configure environment | `06_EPIC_4/.../API Services/.env` |
| Read API docs | `06_EPIC_4/.../API_DOCUMENTATION.md` |

---

## Static Asset URL Mapping

Flask `app.py` maps URL prefixes to filesystem paths:

| URL Prefix | Filesystem Path |
|------------|-----------------|
| `/pages/` | `04_EPIC_2/.../Responsive Frontend Development/` |
| `/css/` | `04_EPIC_2/.../Glassmorphism Design/` |
| `/css-responsive/` | `04_EPIC_2/.../Responsive Frontend Development/` |
| `/css-dashboard/` | `04_EPIC_2/.../Dashboard UI/` |
| `/css-features/` | `05_EPIC_3/` |
| `/js/` | `06_EPIC_4/.../JavaScript Logic/` |
| `/js-epic3/` | `05_EPIC_3/` |
| `/js-ai/` | `06_EPIC_4/.../Claude AI Integration/` |
| `/js-sheets/` | `06_EPIC_4/.../Google Sheets Integration/` |
| `/components/` | `04_EPIC_2/.../Components/` |
| `/forms/` | `04_EPIC_2/.../Forms/` |
| `/assets/` | `04_EPIC_2/.../Components/assets/` |

---

## Related Documents

- [Tech Stack](../Technology%20Stack%20Selection/TECH_STACK.md)
- [Architecture](../../02_Project_Workflow/Architecture%20Diagram/ARCHITECTURE.md)
- [Main README](../../01_Pre-requisites/README.md)
