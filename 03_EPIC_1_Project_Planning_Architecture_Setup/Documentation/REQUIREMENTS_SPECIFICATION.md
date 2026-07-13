# FinWise AI — Requirements Specification

Formal software requirements specification (SRS) for the FinWise AI platform, covering functional requirements, non-functional requirements, interface specifications, and data requirements.

---

## Document Information

| Field | Value |
|-------|-------|
| Project | FinWise AI |
| Version | 1.0 |
| Date | July 2026 |
| Status | Approved |

---

## 1. Introduction

### 1.1 Purpose

This document specifies the complete functional and non-functional requirements for FinWise AI, an intelligent financial advisory web platform providing loan eligibility assessment, credit score analysis, EMI calculation, AI-powered financial advice, and Google Sheets data persistence.

### 1.2 Scope

FinWise AI is a web-based application accessible via modern browsers, served by a Flask backend that provides both REST API and static frontend assets. The system targets individual users seeking financial decision support in the Indian market context.

### 1.3 Definitions

| Term | Definition |
|------|------------|
| EMI | Equated Monthly Installment — fixed monthly loan payment |
| CIBIL | Credit Information Bureau (India) Limited — credit scoring agency |
| EMI Ratio | Total monthly EMI obligations divided by gross monthly income |
| Glassmorphism | UI design style using frosted glass transparency effects |
| EPIC | Large body of work in Agile methodology |

---

## 2. Overall Description

### 2.1 Product Perspective

FinWise AI is a standalone web application that optionally integrates with:
- Anthropic Claude API for AI financial advice
- Google Sheets via Apps Script webhook for record storage

### 2.2 Product Functions

1. User registration and authentication
2. Loan eligibility evaluation
3. Credit score analysis and rating
4. EMI calculation with amortization
5. AI-powered financial advice
6. Assessment record storage and retrieval
7. Responsive dashboard with integration status

### 2.3 User Classes

| Class | Description | Access Level |
|-------|-------------|--------------|
| Guest | Unauthenticated visitor | Landing page, public API endpoints |
| Registered User | Authenticated account holder | Full dashboard access |
| Demo User | Pre-configured test account | Full dashboard access |

---

## 3. Functional Requirements

### 3.1 Authentication Module (FR-AUTH)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|-------------------|
| FR-AUTH-01 | System shall allow user registration with name, email, phone, password | High | POST /api/auth/register returns 200 with user profile |
| FR-AUTH-02 | Name shall be minimum 2 characters | High | 400 error for shorter names |
| FR-AUTH-03 | Email shall be valid format and unique | High | 400 for invalid, 409 for duplicate |
| FR-AUTH-04 | Phone shall be valid 10-digit Indian mobile (6–9 prefix) | High | 400 for invalid format |
| FR-AUTH-05 | Password shall be minimum 6 characters | High | 400 for shorter passwords |
| FR-AUTH-06 | System shall authenticate via email and password | High | POST /api/auth/login creates session |
| FR-AUTH-07 | System shall maintain session across requests | High | GET /api/auth/me returns user when logged in |
| FR-AUTH-08 | System shall support logout | Medium | POST /api/auth/logout clears session |
| FR-AUTH-09 | Passwords shall not be returned in API responses | High | No password field in any response |
| FR-AUTH-10 | Demo account demo@finwise.ai / demo123 shall work | High | Login succeeds without registration |

### 3.2 Loan Eligibility Module (FR-LOAN)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|-------------------|
| FR-LOAN-01 | System shall accept income, credit_score, age, loan_amount, tenure_months, interest_rate, existing_emi | High | All fields parsed from JSON body |
| FR-LOAN-02 | Minimum income shall be ₹25,000/month | High | Rejection reason when below threshold |
| FR-LOAN-03 | Minimum credit score shall be 650 | High | Rejection reason when below threshold |
| FR-LOAN-04 | Age shall be between 21 and 60 years | High | Rejection reason outside range |
| FR-LOAN-05 | EMI-to-income ratio shall not exceed 50% | High | Rejection with ratio percentage |
| FR-LOAN-06 | System shall calculate EMI using reducing balance formula | High | EMI matches standard formula |
| FR-LOAN-07 | System shall return eligibility score 0–100 | High | 25 points per passed criterion |
| FR-LOAN-08 | System shall classify risk as low/medium/high | Medium | Based on credit score and EMI ratio |
| FR-LOAN-09 | System shall return approval recommendation | High | "Approved" or "Not Approved" |
| FR-LOAN-10 | System shall persist last 100 eligibility records | Medium | Records in loan_records.json |

### 3.3 Credit Analysis Module (FR-CREDIT)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|-------------------|
| FR-CREDIT-01 | System shall accept credit score 300–900 | High | 400 for out-of-range scores |
| FR-CREDIT-02 | System shall classify into 5 bands | High | Poor, Fair, Good, Very Good, Excellent |
| FR-CREDIT-03 | System shall return risk level per band | High | High for Poor/Fair, Medium for Good, Low for Very Good/Excellent |
| FR-CREDIT-04 | System shall calculate risk meter percentage | Medium | (score - 300) / 600 × 100 |
| FR-CREDIT-05 | System shall return band-specific suggestions | High | Minimum 3 suggestions per analysis |
| FR-CREDIT-06 | System shall persist last 100 credit reports | Medium | Records in credit_reports.json |

### 3.4 EMI Calculator Module (FR-EMI)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|-------------------|
| FR-EMI-01 | System shall accept principal, interest_rate, tenure_months | High | All fields required |
| FR-EMI-02 | System shall calculate monthly EMI | High | Standard reducing balance formula |
| FR-EMI-03 | System shall return total payment and total interest | High | total_payment = EMI × tenure |
| FR-EMI-04 | System shall generate amortization schedule | Medium | Month-by-month principal/interest/balance |
| FR-EMI-05 | Response shall include first 12 months of schedule | Medium | schedule array with ≤ 12 entries |
| FR-EMI-06 | Zero interest rate shall use simple division | Low | EMI = principal / tenure |

### 3.5 AI Advisor Module (FR-AI)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|-------------------|
| FR-AI-01 | System shall accept income, expenses, goal, credit_score | High | All fields in request body |
| FR-AI-02 | System shall return exactly 5 financial tips | High | Array of 5 tip objects |
| FR-AI-03 | Each tip shall have title, description, priority | High | priority: high/medium/low |
| FR-AI-04 | System shall use Claude API when key configured | High | source: "claude" in response |
| FR-AI-05 | System shall fall back to local tips on failure | High | source: "local" in response |
| FR-AI-06 | Claude timeout shall be 30 seconds | Medium | Falls back after timeout |

### 3.6 Google Sheets Module (FR-SHEET)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|-------------------|
| FR-SHEET-01 | System shall store records with timestamp, type, name, income, amount, score, result | High | All fields in record object |
| FR-SHEET-02 | System shall POST to webhook when configured | High | 200 response from Sheets |
| FR-SHEET-03 | System shall save locally when webhook unavailable | High | Record in sheet_exports.json |
| FR-SHEET-04 | System shall read recent records | Medium | GET /api/sheets/read returns last 20 |
| FR-SHEET-05 | Local exports shall retain last 200 records | Low | Automatic truncation |

### 3.7 Dashboard Module (FR-DASH)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|-------------------|
| FR-DASH-01 | Dashboard shall require authentication | High | Redirect to login if not authenticated |
| FR-DASH-02 | Dashboard shall display user name and email | High | Populated from /api/auth/me |
| FR-DASH-03 | Dashboard shall show API/Claude/Sheets status | Medium | Badges from /api/health |
| FR-DASH-04 | Dashboard shall contain 4 tool panels | High | Loan, Credit, EMI, AI |
| FR-DASH-05 | Dashboard shall update stat cards after assessments | Medium | Eligibility, credit, EMI, income stats |

### 3.8 Health Check (FR-HEALTH)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|-------------------|
| FR-HEALTH-01 | GET /api/health shall return service status | High | status: "healthy" |
| FR-HEALTH-02 | Response shall indicate Claude configuration | Medium | claude_configured: boolean |
| FR-HEALTH-03 | Response shall indicate Sheets configuration | Medium | sheets_configured: boolean |

---

## 4. Non-Functional Requirements

### 4.1 Performance (NFR-PERF)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-PERF-01 | API response time (excluding Claude) | < 2 seconds |
| NFR-PERF-02 | Page load time (first contentful paint) | < 3 seconds |
| NFR-PERF-03 | Claude API timeout | 30 seconds max |
| NFR-PERF-04 | Concurrent users (single server) | 50 users |

### 4.2 Security (NFR-SEC)

| ID | Requirement | Implementation |
|----|-------------|----------------|
| NFR-SEC-01 | API keys stored server-side only | `.env` file, never in frontend |
| NFR-SEC-02 | Session cookies HTTPOnly | Flask config |
| NFR-SEC-03 | Password hashing | SHA-256 with salt |
| NFR-SEC-04 | Input validation on server | All POST endpoints |
| NFR-SEC-05 | CORS configurable | `CORS_ORIGINS` env variable |

### 4.3 Usability (NFR-USE)

| ID | Requirement | Implementation |
|----|-------------|----------------|
| NFR-USE-01 | Responsive design 320px–1920px | CSS media queries |
| NFR-USE-02 | Dark theme default | `data-theme="dark"` |
| NFR-USE-03 | Toast notifications for actions | `toast.js` component |
| NFR-USE-04 | Loading indicators during API calls | `loader.js` + API loading state |
| NFR-USE-05 | Indian currency formatting | ₹ with en-IN locale |

### 4.4 Reliability (NFR-REL)

| ID | Requirement | Implementation |
|----|-------------|----------------|
| NFR-REL-01 | Graceful Claude API failure | Local fallback tips |
| NFR-REL-02 | Graceful Sheets failure | Local JSON storage |
| NFR-REL-03 | JSON file corruption handling | Return empty array on decode error |
| NFR-REL-04 | Health endpoint for monitoring | GET /api/health |

### 4.5 Maintainability (NFR-MAIN)

| ID | Requirement | Implementation |
|----|-------------|----------------|
| NFR-MAIN-01 | EPIC-based folder structure | 8 EPIC directories |
| NFR-MAIN-02 | Modular JavaScript (IIFE pattern) | Separate files per feature |
| NFR-MAIN-03 | Standard API response envelope | `{success, message, data, timestamp}` |
| NFR-MAIN-04 | Pinned dependency versions | requirements.txt with == versions |
| NFR-MAIN-05 | Comprehensive documentation | 20+ markdown files |

---

## 5. Interface Requirements

### 5.1 User Interface

- Glassmorphism dark theme across all pages
- 4 pages: landing, login, register, dashboard
- Font Awesome icons, Inter typography
- Responsive breakpoints: 480px, 768px, 1200px

### 5.2 API Interface

- REST JSON API at `/api/*`
- Standard response envelope
- Session cookie authentication
- Content-Type: application/json

### 5.3 External Interfaces

| Interface | Protocol | Format |
|-----------|----------|--------|
| Claude API | HTTPS POST | Anthropic Messages API JSON |
| Google Sheets | HTTPS POST | JSON webhook payload |

---

## 6. Data Requirements

### 6.1 Data Models

**User:**
```json
{
  "id": "uuid",
  "name": "string",
  "email": "string",
  "phone": "string",
  "password": "hashed-string",
  "created_at": "ISO-8601"
}
```

**Loan Eligibility Record:**
```json
{
  "id": "uuid",
  "eligible": "boolean",
  "eligibility_score": "0-100",
  "risk_level": "low|medium|high",
  "emi": "number",
  "emi_ratio": "number",
  "credit_rating": "string",
  "reasons": ["string"],
  "recommendation": "Approved|Not Approved",
  "timestamp": "ISO-8601",
  "input": "object"
}
```

**Credit Report:**
```json
{
  "id": "uuid",
  "credit_score": "300-900",
  "rating": "object",
  "risk_meter": "0-100",
  "suggestions": ["string"],
  "timestamp": "ISO-8601"
}
```

### 6.2 Data Retention

| File | Retention Policy |
|------|-----------------|
| users.json | Unlimited |
| loan_records.json | Last 100 records |
| credit_reports.json | Last 100 records |
| sheet_exports.json | Last 200 records |

---

## 7. Constraints

| ID | Constraint |
|----|------------|
| CON-01 | No real credit bureau API integration |
| CON-02 | No payment processing |
| CON-03 | English language only |
| CON-04 | Indian financial context (₹, phone format) |
| CON-05 | JSON file storage (no SQL database) |
| CON-06 | Must run via Flask server (not static file access) |

---

## Related Documents

- [Requirements Analysis](../../01_Pre-requisites/Requirement%20Analysis/REQUIREMENTS.md)
- [Project Scope](../Define%20Project%20Scope%20%26%20Workflow/PROJECT_SCOPE.md)
- [API Documentation](../../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md)
