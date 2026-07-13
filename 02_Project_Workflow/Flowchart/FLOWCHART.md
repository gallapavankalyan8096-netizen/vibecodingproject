# FinWise AI — Process Flowcharts

Detailed flowcharts documenting user journeys, business logic, and system processes for FinWise AI.

---

## 1. Application Entry Flow

```mermaid
flowchart TD
    A([Start]) --> B[Open Browser]
    B --> C{URL}
    C -->|/| D[Redirect to /pages/index.html]
    C -->|/pages/index.html| E[Landing Page]
    C -->|/pages/login.html| F[Login Page]
    C -->|/pages/register.html| G[Register Page]
    C -->|/pages/dashboard.html| H{Session Valid?}
    H -->|Yes| I[Dashboard]
    H -->|No| F
    E --> J{User Action}
    J -->|Get Started| G
    J -->|Sign In| F
    F --> K[Authenticate via API]
    K -->|Success| I
    K -->|Failure| L[Show Error Toast]
    L --> F
    G --> M[Register via API]
    M -->|Success| I
    M -->|Failure| N[Show Validation Error]
    N --> G
```

---

## 2. User Registration Flow

```mermaid
flowchart TD
    A([User opens Register page]) --> B[Fill form fields]
    B --> C{Name ≥ 2 chars?}
    C -->|No| D[Error: Name too short]
    C -->|Yes| E{Valid email?}
    E -->|No| F[Error: Invalid email]
    E -->|Yes| G{Valid 10-digit phone?}
    G -->|No| H[Error: Invalid phone]
    G -->|Yes| I{Password ≥ 6 chars?}
    I -->|No| J[Error: Password too short]
    I -->|Yes| K[POST /api/auth/register]
    K --> L{Email exists?}
    L -->|Yes| M[Error: Email already registered]
    L -->|No| N[Hash password + save to users.json]
    N --> O[Create Flask session]
    O --> P[Redirect to Dashboard]
    D --> B
    F --> B
    H --> B
    J --> B
    M --> B
```

---

## 3. User Login Flow

```mermaid
flowchart TD
    A([User opens Login page]) --> B[Enter email and password]
    B --> C[Client-side validation]
    C --> D[POST /api/auth/login]
    D --> E{User found?}
    E -->|No| F[Error: Invalid credentials]
    E -->|Yes| G{Password correct?}
    G -->|No| F
    G -->|Yes| H[Set session user_id]
    H --> I[Return user profile]
    I --> J[Redirect to Dashboard]
    F --> B

    subgraph Demo["Demo Account"]
        DEMO[email: demo@finwise.ai]
        DEMOP[password: demo123]
    end
```

---

## 4. Loan Eligibility Check Flow

```mermaid
flowchart TD
    A([User submits loan form]) --> B[Parse form inputs]
    B --> C{Valid numeric inputs?}
    C -->|No| D[Return 400 Invalid input]
    C -->|Yes| E{Loan amount > 0?}
    E -->|No| F[Return 400 Positive amount required]
    E -->|Yes| G[Run eligibility checks]

    G --> H{Age 21-60?}
    H -->|No| HN[Add rejection reason]
    H -->|Yes| HI[Pass age check +25pts]

    G --> I{Income ≥ ₹25,000?}
    I -->|No| IN[Add rejection reason]
    I -->|Yes| II[Pass income check +25pts]

    G --> J{Credit ≥ 650?}
    J -->|No| JN[Add rejection reason]
    J -->|Yes| JI[Pass credit check +25pts]

    G --> K[Calculate EMI]
    K --> L{EMI ratio < 50%?}
    L -->|No| LN[Add rejection reason]
    L -->|Yes| LI[Pass EMI check +25pts]

    HN --> M[Compile result]
    IN --> M
    JN --> M
    LN --> M
    HI --> M
    II --> M
    JI --> M
    LI --> M

    M --> N{All checks passed?}
    N -->|Yes| O[eligible: true, Approved]
    N -->|No| P[eligible: false, Not Approved]
    O --> Q[Save to loan_records.json]
    P --> Q
    Q --> R[Return JSON response]
    R --> S[Display on dashboard]
```

---

## 5. Credit Score Analysis Flow

```mermaid
flowchart TD
    A([User enters credit score]) --> B{Score 300-900?}
    B -->|No| C[Error: Invalid range]
    B -->|Yes| D[get_credit_rating score]
    D --> E[Determine band: Poor/Fair/Good/Very Good/Excellent]
    E --> F[Calculate risk meter %]
    F --> G[get_credit_suggestions score]
    G --> H[Band-specific recommendations]
    H --> I[Save to credit_reports.json]
    I --> J[Return analysis result]
    J --> K[Update dashboard stat card]
    K --> L[Render suggestions list]
```

---

## 6. EMI Calculation Flow

```mermaid
flowchart TD
    A([User enters loan parameters]) --> B[principal, interest_rate, tenure_months]
    B --> C{Valid positive values?}
    C -->|No| D[Error: Invalid parameters]
    C -->|Yes| E{Interest rate = 0?}
    E -->|Yes| F[EMI = principal / tenure]
    E -->|No| G[EMI = P × r × 1+r^n / 1+r^n-1]
    F --> H[Calculate total payment]
    G --> H
    H --> I[total_interest = total_payment - principal]
    I --> J[build_amortization_schedule]
    J --> K[Return EMI + first 12 months schedule]
    K --> L[Display EMI breakdown on dashboard]
```

---

## 7. AI Financial Advisor Flow

```mermaid
flowchart TD
    A([User submits financial profile]) --> B[income, expenses, goal, credit_score]
    B --> C[Build Claude prompt]
    C --> D{CLAUDE_API_KEY set?}
    D -->|No| E[Use local rule-based tips]
    D -->|Yes| F[POST to Anthropic API]
    F --> G{Response 200?}
    G -->|Yes| H{Valid JSON array?}
    H -->|Yes| I[source: claude]
    H -->|No| E
    G -->|No| E
    E --> J[source: local]
    I --> K[Return 5 tips with priority]
    J --> K
    K --> L[Render tip cards on dashboard]
```

### Local Fallback Logic

```mermaid
flowchart TD
    A[Calculate savings = income - expenses] --> B{Savings < 10% income?}
    B -->|Yes| C[Tip: Reduce discretionary spending - HIGH]
    B -->|No| D[Tip: Build emergency fund - HIGH]
    A --> E{Credit score < 650?}
    E -->|Yes| F[Tip: Improve credit score - HIGH]
    E -->|No| G[Skip credit tip]
    C --> H[Add automate savings - MEDIUM]
    D --> H
    F --> H
    G --> H
    H --> I[Add diversify investments - MEDIUM]
    I --> J[Add goal-specific tip - LOW]
    J --> K[Return 5 tips array]
```

---

## 8. Google Sheets Storage Flow

```mermaid
flowchart TD
    A([Assessment completed]) --> B[Build record object]
    B --> C{GOOGLE_SHEETS_WEBHOOK_URL set?}
    C -->|No| D[Save to sheet_exports.json locally]
    D --> E[Return stored: local]
    C -->|Yes| F[POST to Apps Script webhook]
    F --> G{Response 200?}
    G -->|Yes| H[Return stored: sheets]
    G -->|No| I[Return 502 error]
    E --> J[Show info toast: local mode]
    H --> K[Show success toast]
    I --> L[Show error toast]
```

---

## 9. Dashboard Initialization Flow

```mermaid
flowchart TD
    A([Dashboard page load]) --> B[Show boot loader]
    B --> C[GET /api/auth/me]
    C --> D{Authenticated?}
    D -->|No| E[Redirect to login]
    D -->|Yes| F[Populate user info + avatar]
    F --> G[GET /api/health]
    G --> H[Update API/Claude/Sheets badges]
    H --> I[Bind form event listeners]
    I --> J[Initialize dashboard panels]
    J --> K[Hide boot loader]
    K --> L[Dashboard ready]
```

---

## 10. API Error Handling Flow

```mermaid
flowchart TD
    A([API Request]) --> B{Network available?}
    B -->|No| C[ApiError: Network error]
    B -->|Yes| D[Send fetch with credentials]
    D --> E{HTTP 2xx?}
    E -->|No| F[Parse error message from envelope]
    E -->|Yes| G{success: true?}
    G -->|No| F
    G -->|Yes| H[Return data]
    C --> I[Show error toast]
    F --> I
    H --> J[Update UI with results]
```

---

## 11. Testing Flow

```mermaid
flowchart TD
    A([Developer runs tests]) --> B[pytest test_api.py]
    B --> C[test_health_endpoint]
    B --> D[test_loan_eligibility_eligible]
    B --> E[test_loan_eligibility_rejected]
    B --> F[test_credit_analyze]
    B --> G[test_emi_calculate]
    B --> H[test_auth_login_demo_user]
    C --> I{All pass?}
    D --> I
    E --> I
    F --> I
    G --> I
    H --> I
    I -->|Yes| J([Tests passed])
    I -->|No| K[Fix failing endpoint]
    K --> B
```

---

## Related Documents

- [Architecture](../Architecture%20Diagram/ARCHITECTURE.md)
- [Project Workflow README](../README.md)
- [API Documentation](../../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md)
