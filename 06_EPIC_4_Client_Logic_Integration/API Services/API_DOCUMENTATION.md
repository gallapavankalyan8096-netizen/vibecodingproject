# FinWise AI — API Documentation

Complete REST API reference for the FinWise AI backend. All endpoints are served by the Flask application in `06_EPIC_4_Client_Logic_Integration/API Services/`.

---

## Base Information

| Property | Value |
|----------|-------|
| Base URL | `http://<host>:<port>/api` |
| Default Host | `127.0.0.1` (dev) / `0.0.0.0` (production) |
| Default Port | `5000` |
| Content-Type | `application/json` |
| Authentication | Flask session cookies (`credentials: include`) |
| Response Format | Standard JSON envelope |

---

## Standard Response Envelope

All API responses follow this structure:

```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": { },
  "timestamp": "2026-07-12T10:00:00.000000+00:00"
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error description",
  "data": null,
  "timestamp": "2026-07-12T10:00:00.000000+00:00"
}
```

### HTTP Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful operation |
| 400 | Bad Request | Invalid input / validation failure |
| 401 | Unauthorized | Not authenticated / invalid credentials |
| 404 | Not Found | User not found |
| 409 | Conflict | Email already registered |
| 502 | Bad Gateway | External service (Claude/Sheets) failure |

---

## Client SDK

The frontend uses `FinWiseAPI` (defined in `api.js`):

```javascript
// All methods return Promises that resolve to the `data` field
await FinWiseAPI.health();
await FinWiseAPI.login({ email: "demo@finwise.ai", password: "demo123" });
await FinWiseAPI.checkLoanEligibility({ income: 50000, credit_score: 720, ... });
```

Override base URL for cross-origin deployments:

```javascript
window.FINWISE_API_BASE = "https://api.example.com";
```

---

## Endpoints

### Health Check

#### `GET /api/health`

Returns server status and integration configuration.

**Authentication:** Not required

**Response `data`:**

```json
{
  "status": "healthy",
  "service": "FinWise AI API",
  "claude_configured": false,
  "sheets_configured": false
}
```

**Example:**

```bash
curl http://127.0.0.1:5000/api/health
```

---

## Authentication

### Register

#### `POST /api/auth/register`

Create a new user account and establish a session.

**Authentication:** Not required

**Request Body:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `name` | string | Yes | Min 2 characters |
| `email` | string | Yes | Valid email format, unique |
| `phone` | string | Yes | 10-digit Indian mobile (6–9 prefix) |
| `password` | string | Yes | Min 6 characters |

**Request Example:**

```json
{
  "name": "Raj Kumar",
  "email": "raj@example.com",
  "phone": "9876543210",
  "password": "secure123"
}
```

**Success Response `data`:**

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Raj Kumar",
  "email": "raj@example.com",
  "phone": "9876543210",
  "created_at": "2026-07-12T10:00:00+00:00"
}
```

**Error Responses:**

| Status | Message |
|--------|---------|
| 400 | Name must be at least 2 characters |
| 400 | Invalid email address |
| 400 | Invalid phone number (10 digits required) |
| 400 | Password must be at least 6 characters |
| 409 | Email already registered |

---

### Login

#### `POST /api/auth/login`

Authenticate user and create a Flask session.

**Authentication:** Not required

**Request Body:**

| Field | Type | Required |
|-------|------|----------|
| `email` | string | Yes |
| `password` | string | Yes |

**Request Example (Demo Account):**

```json
{
  "email": "demo@finwise.ai",
  "password": "demo123"
}
```

**Success Response `data`:**

```json
{
  "id": "user-001",
  "name": "Demo User",
  "email": "demo@finwise.ai",
  "phone": "9876543210",
  "created_at": "2026-01-15T10:00:00Z"
}
```

**Error Responses:**

| Status | Message |
|--------|---------|
| 401 | Invalid email or password |

**curl Example (with session cookie):**

```bash
curl -X POST http://127.0.0.1:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@finwise.ai","password":"demo123"}' \
  -c cookies.txt
```

---

### Logout

#### `POST /api/auth/logout`

Clear the current session.

**Authentication:** Session cookie

**Request Body:** None

**Success Response:**

```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": null
}
```

---

### Current User

#### `GET /api/auth/me`

Return the currently authenticated user's profile.

**Authentication:** Required (session cookie)

**Success Response `data`:** User object (same as login response)

**Error Responses:**

| Status | Message |
|--------|---------|
| 401 | Not authenticated |
| 404 | User not found |

**curl Example:**

```bash
curl http://127.0.0.1:5000/api/auth/me -b cookies.txt
```

---

## Loan Eligibility

### Check Eligibility

#### `POST /api/loan/eligibility`

Evaluate loan eligibility against business rules.

**Authentication:** Not required

**Business Rules:**

| Rule | Threshold |
|------|-----------|
| Minimum income | ₹25,000/month |
| Minimum credit score | 650 |
| Maximum EMI-to-income ratio | 50% |
| Age range | 21–60 years |

**Request Body:**

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `income` | number | Yes | — | Monthly gross income (₹) |
| `credit_score` | integer | Yes | — | Credit score (300–900) |
| `age` | integer | Yes | — | Applicant age |
| `loan_amount` | number | Yes | — | Requested loan amount (₹) |
| `tenure_months` | integer | Yes | — | Loan tenure in months |
| `interest_rate` | number | No | 10 | Annual interest rate (%) |
| `existing_emi` | number | No | 0 | Existing monthly EMI obligations (₹) |

**Request Example:**

```json
{
  "income": 50000,
  "credit_score": 720,
  "age": 32,
  "loan_amount": 2000000,
  "tenure_months": 120,
  "interest_rate": 9.5,
  "existing_emi": 0
}
```

**Success Response `data`:**

```json
{
  "eligible": true,
  "eligibility_score": 100,
  "risk_level": "medium",
  "emi": 25845.67,
  "emi_ratio": 51.69,
  "monthly_emi": 25845.67,
  "total_interest": 1101480.40,
  "total_payment": 3101480.40,
  "credit_rating": "Good",
  "reasons": ["All eligibility criteria met"],
  "recommendation": "Approved",
  "timestamp": "2026-07-12T10:00:00+00:00",
  "input": { }
}
```

**Eligibility Score Breakdown:**

| Criterion | Points |
|-----------|--------|
| Age 21–60 | 25 |
| Income ≥ ₹25,000 | 25 |
| Credit score ≥ 650 | 25 |
| EMI ratio < 50% | 25 |

**Client Method:** `FinWiseAPI.checkLoanEligibility(payload)`

---

## Credit Analysis

### Analyze Credit Score

#### `POST /api/credit/analyze`

Classify credit score and return rating with suggestions.

**Authentication:** Not required

**Request Body:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `credit_score` | integer | Yes | 300–900 |

**Request Example:**

```json
{
  "credit_score": 745
}
```

**Success Response `data`:**

```json
{
  "credit_score": 745,
  "rating": {
    "rating": "Very Good",
    "band": "very_good",
    "risk_level": "low",
    "min": 740,
    "max": 799
  },
  "risk_meter": 74.2,
  "suggestions": [
    "Pay all bills on time every month",
    "Keep credit utilization below 30%",
    "Avoid applying for multiple loans simultaneously",
    "Continue excellent payment history",
    "Negotiate better interest rates with lenders",
    "Explore premium financial products for high-score customers"
  ],
  "timestamp": "2026-07-12T10:00:00+00:00"
}
```

**Credit Bands:**

| Band | Range | Risk Level |
|------|-------|------------|
| Poor | 300–579 | High |
| Fair | 580–669 | High |
| Good | 670–739 | Medium |
| Very Good | 740–799 | Low |
| Excellent | 800–900 | Low |

**Client Method:** `FinWiseAPI.analyzeCredit(payload)`

---

## EMI Calculator

### Calculate EMI

#### `POST /api/emi/calculate`

Calculate monthly EMI, total payment, interest, and amortization schedule.

**Authentication:** Not required

**Formula (Reducing Balance):**

```
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)

Where:
  P = Principal
  r = Monthly interest rate (annual_rate / 12 / 100)
  n = Tenure in months
```

**Request Body:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `principal` | number | Yes | > 0 |
| `interest_rate` | number | Yes | ≥ 0 |
| `tenure_months` | integer | Yes | > 0 |

**Request Example:**

```json
{
  "principal": 1500000,
  "interest_rate": 9.5,
  "tenure_months": 120
}
```

**Success Response `data`:**

```json
{
  "emi": 19499.32,
  "total_payment": 2339918.40,
  "total_interest": 839918.40,
  "principal": 1500000,
  "interest_rate": 9.5,
  "tenure_months": 120,
  "schedule": [
    {
      "month": 1,
      "emi": 19499.32,
      "principal": 7624.32,
      "interest": 11875.00,
      "balance": 1492375.68
    }
  ],
  "full_schedule_available": true,
  "total_months": 120,
  "timestamp": "2026-07-12T10:00:00+00:00"
}
```

**Note:** Response includes first 12 months of schedule. `full_schedule_available: true` indicates more months exist.

**Client Method:** `FinWiseAPI.calculateEmi(payload)`

---

## AI Financial Advisor

### Get Financial Advice

#### `POST /api/ai/advice`

Generate personalized financial tips via Claude AI or local rule-based fallback.

**Authentication:** Not required

**Request Body:**

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `income` | number | Yes | — | Monthly income (₹) |
| `expenses` | number | Yes | — | Monthly expenses (₹) |
| `goal` | string | No | "general savings" | Financial goal description |
| `credit_score` | number | No | 700 | Current credit score |

**Request Example:**

```json
{
  "income": 50000,
  "expenses": 30000,
  "goal": "home purchase",
  "credit_score": 720
}
```

**Success Response `data`:**

```json
{
  "tips": [
    {
      "title": "Build Emergency Fund",
      "description": "You can save ₹20,000/month. Target 6 months of expenses in a liquid fund.",
      "priority": "high"
    },
    {
      "title": "Automate Savings",
      "description": "Set up auto-transfer to a separate savings account on payday.",
      "priority": "medium"
    }
  ],
  "source": "local",
  "timestamp": "2026-07-12T10:00:00+00:00"
}
```

**Source Values:**

| Value | Meaning |
|-------|---------|
| `claude` | Tips generated by Claude AI |
| `local` | Rule-based fallback tips |

**Client Method:** `FinWiseAPI.getFinancialAdvice(payload)`

---

## Google Sheets Integration

### Store Record

#### `POST /api/sheets/store`

Store an assessment record to Google Sheets or local JSON fallback.

**Authentication:** Not required

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | string | No | Record type (e.g., "loan", "credit", "emi") |
| `name` | string | No | User or assessment name |
| `income` | string/number | No | Income value |
| `amount` | string/number | No | Loan/transaction amount |
| `score` | string/number | No | Credit score |
| `result` | object | No | Full assessment result object |

**Request Example:**

```json
{
  "type": "loan",
  "name": "Demo User",
  "income": 50000,
  "amount": 2000000,
  "score": 720,
  "result": {
    "eligible": true,
    "recommendation": "Approved"
  }
}
```

**Success Response (Sheets configured):**

```json
{
  "success": true,
  "message": "Record stored in Google Sheets",
  "data": {
    "timestamp": "2026-07-12T10:00:00+00:00",
    "type": "loan",
    "name": "Demo User",
    "income": 50000,
    "amount": 2000000,
    "score": 720,
    "result": "{\"eligible\": true}"
  }
}
```

**Success Response (Local fallback):**

```json
{
  "success": true,
  "message": "Record saved locally (Google Sheets webhook not configured)",
  "data": {
    "stored": "local",
    "record": { }
  }
}
```

**Client Method:** `FinWiseAPI.storeToSheets(payload)`

---

### Read Records

#### `GET /api/sheets/read`

Retrieve recent stored records from local cache.

**Authentication:** Not required

**Success Response `data`:**

```json
{
  "exports": [],
  "loan_records": [],
  "credit_reports": []
}
```

Each array contains the last 20 records.

**Client Method:** `FinWiseAPI.readSheets()`

---

## Static Asset Routes

The Flask app also serves frontend assets. These are not API endpoints but are documented for completeness.

| Route | Content |
|-------|---------|
| `/` | Redirect to `/pages/index.html` |
| `/pages/<filename>` | HTML pages |
| `/css/<filename>` | Core stylesheets |
| `/css-responsive/<filename>` | Responsive CSS |
| `/css-dashboard/<filename>` | Dashboard CSS |
| `/css-features/<path>` | Feature CSS |
| `/js/<filename>` | API client, app.js |
| `/js-epic3/<path>` | Financial feature JS |
| `/js-ai/<filename>` | AI integration JS |
| `/js-sheets/<filename>` | Sheets integration JS |
| `/components/<filename>` | UI components |
| `/forms/<filename>` | Form validation |
| `/assets/<filename>` | Icons, images |

---

## Error Handling in Client

The `FinWiseAPI` client throws `ApiError` on failures:

```javascript
try {
  const result = await FinWiseAPI.login({ email, password });
} catch (err) {
  if (err instanceof FinWiseAPI.ApiError) {
    console.log(err.message);  // Server error message
    console.log(err.status);   // HTTP status code
    console.log(err.body);     // Full response envelope
  }
}
```

**Loading State:**

```javascript
FinWiseAPI.onLoadingChange(function (isLoading, count) {
  // Show/hide global loader
});
```

---

## Testing

Run the API test suite:

```bash
cd "07_EPIC_5_Testing_Deployment/Functional Testing"
pip install pytest
pytest test_api.py -v
```

**Test Coverage:**

| Test | Endpoint |
|------|----------|
| `test_health_endpoint` | GET /api/health |
| `test_loan_eligibility_eligible` | POST /api/loan/eligibility |
| `test_loan_eligibility_rejected_low_income` | POST /api/loan/eligibility |
| `test_credit_analyze` | POST /api/credit/analyze |
| `test_emi_calculate` | POST /api/emi/calculate |
| `test_auth_login_demo_user` | POST /api/auth/login |

---

## Environment Variables

| Variable | Effect on API |
|----------|---------------|
| `SECRET_KEY` | Session cookie signing |
| `FLASK_DEBUG` | Debug mode, auto-reload |
| `FLASK_HOST` | Bind address |
| `FLASK_PORT` | Server port |
| `CLAUDE_API_KEY` | Enables Claude AI tips |
| `CLAUDE_MODEL` | Claude model selection |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Enables Sheets storage |
| `CORS_ORIGINS` | Allowed cross-origin origins |

---

## Related Documents

- [Environment Setup](../../01_Pre-requisites/Environment%20Setup/ENVIRONMENT_SETUP.md)
- [Architecture](../../02_Project_Workflow/Architecture%20Diagram/ARCHITECTURE.md)
- [Google Sheets Setup](../Google%20Sheets%20Integration/sheets-auth.md)
