# FinWise AI — Requirements Analysis

Comprehensive software, hardware, API, and browser requirements for developing, running, and deploying FinWise AI.

---

## 1. Hardware Requirements

### Minimum (Development)

| Component | Specification |
|-----------|---------------|
| Processor | Dual-core 2.0 GHz (Intel i3 / AMD Ryzen 3 equivalent) |
| RAM | 4 GB |
| Storage | 500 MB free disk space |
| Display | 1280 × 720 resolution |
| Network | Broadband internet (for Claude API and Google Sheets) |

### Recommended (Development)

| Component | Specification |
|-----------|---------------|
| Processor | Quad-core 2.5 GHz+ (Intel i5 / AMD Ryzen 5) |
| RAM | 8 GB or more |
| Storage | 2 GB free (includes venv, logs, data files) |
| Display | 1920 × 1080 or higher |
| Network | Stable broadband (10 Mbps+) |

### Production Server

| Component | Specification |
|-----------|---------------|
| Processor | 2 vCPUs minimum |
| RAM | 1 GB minimum (2 GB recommended) |
| Storage | 1 GB SSD |
| Network | HTTPS-enabled with outbound HTTPS to `api.anthropic.com` |
| Concurrent users | ~50 users on single Gunicorn worker (demo scale) |

---

## 2. Software Requirements

### Operating Systems

| OS | Versions Supported |
|----|-------------------|
| Windows | 10, 11 (64-bit) |
| macOS | 11 Big Sur and later |
| Linux | Ubuntu 20.04+, Debian 11+, Fedora 35+ |

### Runtime & Tools

| Software | Version | Required | Notes |
|----------|---------|----------|-------|
| Python | 3.10 – 3.12 | Yes | Backend runtime |
| pip | 21.0+ | Yes | Package installation |
| Git | 2.30+ | Recommended | Version control |
| Virtual environment | — | Recommended | `venv` module (built into Python) |
| pytest | 7.0+ | Optional | API functional testing |
| Gunicorn | 22.0.0 | Production | Included in requirements.txt |

### Python Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| Flask | 3.0.3 | Web framework |
| flask-cors | 4.0.1 | CORS middleware |
| requests | 2.32.3 | HTTP client |
| python-dotenv | 1.0.1 | Environment configuration |
| gunicorn | 22.0.0 | Production WSGI server |

### External Services (Optional)

| Service | Purpose | Fallback |
|---------|---------|----------|
| Anthropic Claude API | AI financial advice | Local rule-based tips |
| Google Sheets (Apps Script) | Record persistence | Local `sheet_exports.json` |

---

## 3. Browser Requirements

### Supported Browsers

| Browser | Minimum Version | Recommended |
|---------|-----------------|-------------|
| Google Chrome | 90 | Latest |
| Mozilla Firefox | 88 | Latest |
| Microsoft Edge | 90 | Latest |
| Safari | 14 | Latest (macOS/iOS) |
| Samsung Internet | 14 | Latest (Android) |

### Required Browser Capabilities

| Feature | Usage in FinWise AI |
|---------|---------------------|
| ES6+ JavaScript | All client modules (`api.js`, `dashboard.js`, etc.) |
| Fetch API | REST API communication with credentials |
| CSS Grid & Flexbox | Responsive layouts |
| CSS `backdrop-filter` | Glassmorphism visual effects |
| CSS Custom Properties | Theme variables |
| `sessionStorage` / cookies | Session management via Flask cookies |
| SVG support | Logo and icon rendering |
| `number` input type | Financial form fields |

### Unsupported Environments

- Internet Explorer (all versions)
- Browsers with JavaScript disabled
- Opening HTML files via `file://` protocol (must use Flask server)

### Responsive Breakpoints

| Breakpoint | Target Devices |
|------------|----------------|
| ≥ 1200px | Desktop, large tablets (landscape) |
| 768px – 1199px | Tablets, small laptops |
| 480px – 767px | Large phones, small tablets |
| < 480px | Mobile phones |

---

## 4. API Requirements

### Internal REST API

| Property | Specification |
|----------|---------------|
| Base URL | `http://<host>:<port>/api` |
| Protocol | HTTP (development), HTTPS (production) |
| Format | JSON request/response |
| Authentication | Flask session cookies (`credentials: include`) |
| CORS | Configurable via `CORS_ORIGINS` |

### API Endpoints

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/health` | GET | No | Health and integration status |
| `/api/auth/register` | POST | No | User registration |
| `/api/auth/login` | POST | No | User login |
| `/api/auth/logout` | POST | Yes | Session termination |
| `/api/auth/me` | GET | Yes | Current user profile |
| `/api/loan/eligibility` | POST | No* | Loan eligibility evaluation |
| `/api/credit/analyze` | POST | No* | Credit score analysis |
| `/api/emi/calculate` | POST | No* | EMI calculation |
| `/api/ai/advice` | POST | No* | AI financial advice |
| `/api/sheets/store` | POST | No* | Store record to Sheets |
| `/api/sheets/read` | GET | No* | Read cached records |

*Financial endpoints are accessible without authentication; dashboard UI requires login for full experience.

### Request/Response Format

**Standard Response Envelope:**

```json
{
  "success": true,
  "message": "Human-readable status",
  "data": { },
  "timestamp": "2026-07-12T10:00:00+00:00"
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Validation error description",
  "data": null,
  "timestamp": "2026-07-12T10:00:00+00:00"
}
```

### External API Requirements

#### Anthropic Claude API

| Property | Value |
|----------|-------|
| Endpoint | `https://api.anthropic.com/v1/messages` |
| Authentication | `x-api-key` header |
| API Version Header | `anthropic-version: 2023-06-01` |
| Default Model | `claude-sonnet-4-20250514` |
| Timeout | 30 seconds |
| Rate Limits | Per Anthropic account tier |

#### Google Sheets (Apps Script Webhook)

| Property | Value |
|----------|-------|
| Method | POST |
| Content-Type | `application/json` |
| Timeout | 15 seconds |
| Payload Fields | `timestamp`, `type`, `name`, `income`, `amount`, `score`, `result` |
| Access | "Anyone" for webhook deployment |

---

## 5. Functional Requirements

### Authentication

| ID | Requirement |
|----|-------------|
| FR-AUTH-01 | Users can register with name, email, phone, and password |
| FR-AUTH-02 | Email must be unique and valid format |
| FR-AUTH-03 | Phone must be valid 10-digit Indian mobile number |
| FR-AUTH-04 | Password minimum length is 6 characters |
| FR-AUTH-05 | Users can log in and maintain session across requests |
| FR-AUTH-06 | Demo account `demo@finwise.ai` / `demo123` must work |

### Loan Eligibility

| ID | Requirement |
|----|-------------|
| FR-LOAN-01 | Accept income, credit score, age, loan amount, tenure, interest rate, existing EMI |
| FR-LOAN-02 | Enforce minimum income ₹25,000 |
| FR-LOAN-03 | Enforce minimum credit score 650 |
| FR-LOAN-04 | Enforce age range 21–60 |
| FR-LOAN-05 | Enforce EMI-to-income ratio below 50% |
| FR-LOAN-06 | Return eligibility score (0–100), risk level, and reasons |
| FR-LOAN-07 | Persist last 100 eligibility records |

### Credit Analysis

| ID | Requirement |
|----|-------------|
| FR-CREDIT-01 | Accept credit score 300–900 |
| FR-CREDIT-02 | Classify into Poor, Fair, Good, Very Good, Excellent |
| FR-CREDIT-03 | Return risk meter percentage and suggestions |
| FR-CREDIT-04 | Persist last 100 credit reports |

### EMI Calculator

| ID | Requirement |
|----|-------------|
| FR-EMI-01 | Calculate EMI using reducing balance formula |
| FR-EMI-02 | Return total payment and total interest |
| FR-EMI-03 | Generate amortization schedule (first 12 months in response) |

### AI Advisor

| ID | Requirement |
|----|-------------|
| FR-AI-01 | Accept income, expenses, goal, and credit score |
| FR-AI-02 | Return 5 actionable tips with title, description, priority |
| FR-AI-03 | Use Claude API when key is configured |
| FR-AI-04 | Fall back to local rule-based tips on failure |

### Google Sheets

| ID | Requirement |
|----|-------------|
| FR-SHEET-01 | Store assessment records via webhook |
| FR-SHEET-02 | Fall back to local JSON when webhook unavailable |
| FR-SHEET-03 | Read endpoint returns recent exports and records |

---

## 6. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Performance | API responses under 2 seconds (excluding Claude API) |
| Availability | Single-server deployment suitable for demo/education |
| Security | Passwords hashed (SHA-256 + salt); session cookies HTTPOnly |
| Scalability | JSON file storage; suitable for low-volume demo use |
| Usability | Responsive UI, dark theme, glassmorphism design |
| Maintainability | EPIC-based folder structure, modular JS modules |
| Testability | pytest functional tests for all API endpoints |

---

## 7. Environment Variable Requirements

| Variable | Development | Production |
|----------|-------------|------------|
| `SECRET_KEY` | Default OK | Strong random key required |
| `FLASK_DEBUG` | `true` | `false` |
| `FLASK_HOST` | `127.0.0.1` | `0.0.0.0` |
| `FLASK_PORT` | `5000` | Platform-assigned or `5000` |
| `CLAUDE_API_KEY` | Optional | Recommended |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Optional | Recommended |
| `CORS_ORIGINS` | `*` | Specific domain(s) |

---

## 8. Data Requirements

| Data File | Format | Max Records Retained |
|-----------|--------|---------------------|
| `users.json` | JSON array | Unlimited |
| `loan_records.json` | JSON array | Last 100 |
| `credit_reports.json` | JSON array | Last 100 |
| `sheet_exports.json` | JSON array | Last 200 |

---

## 9. Compliance & Disclaimer

FinWise AI is an **educational demonstration platform**. It does not:

- Connect to real credit bureaus (CIBIL, Experian, etc.)
- Provide legally binding loan approvals
- Constitute professional financial advice
- Store data in HIPAA/PCI-compliant infrastructure

For production financial services, additional regulatory compliance, encryption at rest, audit logging, and certified credit data integrations would be required.

---

## Related Documents

- [Environment Setup](../Environment%20Setup/ENVIRONMENT_SETUP.md)
- [Requirements Specification](../../03_EPIC_1_Project_Planning_Architecture_Setup/Documentation/REQUIREMENTS_SPECIFICATION.md)
- [API Documentation](../../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md)
