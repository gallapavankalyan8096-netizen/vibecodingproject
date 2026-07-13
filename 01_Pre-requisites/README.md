# FinWise AI

**Intelligent Loan Eligibility, Credit Analysis & Financial Advisory Platform**

FinWise AI is a full-stack financial advisory web application that helps users check loan eligibility, analyze credit scores, calculate EMI, receive AI-powered financial guidance via Claude, and persist assessment records to Google Sheets. The platform features a modern glassmorphism UI with responsive design and a Flask REST API backend.

---

## Features

| Feature | Description |
|---------|-------------|
| **Loan Eligibility Checker** | Evaluates approval likelihood based on income, age, credit score, EMI ratio, and loan parameters |
| **Credit Score Analyzer** | Classifies scores (300–900) into rating bands with risk meters and actionable suggestions |
| **EMI Calculator** | Computes monthly EMI, total interest, and amortization schedules using reducing-balance formula |
| **AI Financial Advisor** | Personalized tips via Claude AI (Anthropic) with intelligent local fallback |
| **Google Sheets Integration** | Stores assessment records via Apps Script webhook with local JSON fallback |
| **User Authentication** | Session-based register/login with demo account support |
| **Glassmorphism Dashboard** | Unified dashboard with real-time API, Claude, and Sheets status badges |
| **Responsive Design** | Mobile-first layout with dark theme and smooth animations |

---

## Tech Stack

### Frontend
- HTML5, CSS3, Vanilla JavaScript (ES6+)
- Glassmorphism design system (`glassmorphism.css`, `style.css`)
- Font Awesome 6.5, Google Fonts (Inter)
- Client API layer (`FinWiseAPI` in `api.js`)

### Backend
- Python 3.10+
- Flask 3.0.3 with Flask-CORS
- Session-based authentication (JSON file storage)
- Gunicorn for production deployment

### Integrations
- **Claude AI** (Anthropic Messages API) — `claude-sonnet-4-20250514`
- **Google Sheets** — Apps Script webhook for record persistence

### Data Storage
- JSON files (`users.json`, `loan_records.json`, `credit_reports.json`, `sheet_exports.json`)

---

## Prerequisites

- Python 3.10 or higher
- pip (Python package manager)
- Modern web browser (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)
- Optional: Claude API key, Google Sheets webhook URL

See [Environment Setup](Environment%20Setup/ENVIRONMENT_SETUP.md) and [Installation Guide](Software%20Installation/INSTALLATION_GUIDE.md) for detailed setup instructions.

---

## Quick Start

### 1. Navigate to API Services

```bash
cd "06_EPIC_4_Client_Logic_Integration/API Services"
```

From the project root (`frontend/public/project/`):

```bash
cd "c:\pavan\priniciple\frontend\public\project\06_EPIC_4_Client_Logic_Integration\API Services"
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment (Optional)

Copy the example environment file and edit as needed:

```bash
copy .env.example .env
```

Minimum configuration works out of the box. Add `CLAUDE_API_KEY` and `GOOGLE_SHEETS_WEBHOOK_URL` for full integration features.

### 4. Run the Server

```bash
python app.py
```

### 5. Open the Application

| Resource | URL |
|----------|-----|
| Landing Page | http://127.0.0.1:5000/pages/index.html |
| Login | http://127.0.0.1:5000/pages/login.html |
| Dashboard | http://127.0.0.1:5000/pages/dashboard.html |
| API Health | http://127.0.0.1:5000/api/health |

---

## Demo Credentials

| Field | Value |
|-------|-------|
| Email | `demo@finwise.ai` |
| Password | `demo123` |

Use these credentials on the login page to access the dashboard and all financial tools without registering.

---

## Project Structure

```
project/
├── 01_Pre-requisites/          # Setup guides and requirements
├── 02_Project_Workflow/        # Architecture, flowcharts, timeline
├── 03_EPIC_1_.../              # Planning, scope, tech stack
├── 04_EPIC_2_Frontend_UI_Development/
├── 05_EPIC_3_Core_Financial_Feature_Development/
├── 06_EPIC_4_Client_Logic_Integration/
│   └── API Services/           # Flask backend (start here)
├── 07_EPIC_5_Testing_Deployment/
└── 08_Conclusion/
```

See [Folder Structure](../03_EPIC_1_Project_Planning_Architecture_Setup/Folder%20Structure/FOLDER_STRUCTURE.md) for the complete directory map.

---

## API Overview

All endpoints are prefixed with `/api`. Standard response envelope:

```json
{
  "success": true,
  "message": "Operation description",
  "data": { },
  "timestamp": "2026-07-12T10:00:00+00:00"
}
```

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/health` | GET | Server and integration status |
| `/api/auth/register` | POST | Create account |
| `/api/auth/login` | POST | Authenticate session |
| `/api/auth/logout` | POST | End session |
| `/api/auth/me` | GET | Current user |
| `/api/loan/eligibility` | POST | Loan eligibility check |
| `/api/credit/analyze` | POST | Credit score analysis |
| `/api/emi/calculate` | POST | EMI calculation |
| `/api/ai/advice` | POST | AI financial tips |
| `/api/sheets/store` | POST | Store record to Sheets |
| `/api/sheets/read` | GET | Read cached records |

Full API documentation: [API_DOCUMENTATION.md](../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md)

---

## Running Tests

```bash
cd "07_EPIC_5_Testing_Deployment/Functional Testing"
pip install pytest
pytest test_api.py -v
```

---

## Business Rules (Loan Eligibility)

| Rule | Threshold |
|------|-----------|
| Minimum income | ₹25,000/month |
| Minimum credit score | 650 |
| Maximum EMI-to-income ratio | 50% |
| Age range | 21–60 years |
| Credit score range | 300–900 |

---

## Documentation Index

| Document | Path |
|----------|------|
| Environment Setup | [ENVIRONMENT_SETUP.md](Environment%20Setup/ENVIRONMENT_SETUP.md) |
| Installation Guide | [INSTALLATION_GUIDE.md](Software%20Installation/INSTALLATION_GUIDE.md) |
| Requirements | [REQUIREMENTS.md](Requirement%20Analysis/REQUIREMENTS.md) |
| References | [REFERENCES.md](References/REFERENCES.md) |
| Architecture | [ARCHITECTURE.md](../02_Project_Workflow/Architecture%20Diagram/ARCHITECTURE.md) |
| API Docs | [API_DOCUMENTATION.md](../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md) |
| Project Summary | [PROJECT_SUMMARY.md](../08_Conclusion/Final%20Report/PROJECT_SUMMARY.md) |

---

## License & Attribution

FinWise AI © 2026 — Educational and demonstration project for intelligent financial advisory.
