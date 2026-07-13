# FinWise AI — System Architecture

Comprehensive architecture documentation for the FinWise AI platform, including high-level system design, component interactions, data flow, and deployment topology.

---

## 1. High-Level Architecture

FinWise AI follows a **monolithic Flask architecture** where a single Python process serves both the REST API and static frontend assets. External services (Claude AI, Google Sheets) are accessed via server-side HTTP calls to keep API keys secure.

```mermaid
graph TB
    subgraph Client["Client Layer (Browser)"]
        HTML[HTML Pages]
        CSS[Glassmorphism CSS]
        JS[Vanilla JavaScript]
        API_CLIENT[FinWiseAPI Client]
    end

    subgraph Server["Server Layer (Flask)"]
        APP[app.py - Entry Point]
        ROUTES[routes.py - REST API]
        UTILS[utils.py - Business Logic]
        CONFIG[config.py - Settings]
    end

    subgraph Storage["Data Layer"]
        USERS[(users.json)]
        LOANS[(loan_records.json)]
        CREDITS[(credit_reports.json)]
        EXPORTS[(sheet_exports.json)]
    end

    subgraph External["External Services"]
        CLAUDE[Claude AI API]
        SHEETS[Google Sheets Webhook]
    end

    HTML --> API_CLIENT
    JS --> API_CLIENT
    API_CLIENT -->|HTTP /api/*| ROUTES
    APP --> ROUTES
    ROUTES --> UTILS
    ROUTES --> CONFIG
    UTILS --> USERS
    UTILS --> LOANS
    UTILS --> CREDITS
    ROUTES -->|POST /api/ai/advice| CLAUDE
    ROUTES -->|POST /api/sheets/store| SHEETS
    ROUTES --> EXPORTS
    APP -->|Static Routes| HTML
    APP -->|Static Routes| CSS
    APP -->|Static Routes| JS
```

---

## 2. Component Architecture

### 2.1 Frontend Components (EPIC 2 & 3)

```mermaid
graph LR
    subgraph Pages["Pages (EPIC 2)"]
        INDEX[index.html]
        LOGIN[login.html]
        REGISTER[register.html]
        DASH[dashboard.html]
    end

    subgraph Design["Design System"]
        STYLE[style.css]
        GLASS[glassmorphism.css]
        RESP[responsive.css]
        ANIM[animations.css]
    end

    subgraph Components["Reusable Components"]
        NAV[navbar.js]
        TOAST[toast.js]
        LOADER[loader.js]
        VALID[validation.js]
    end

    subgraph Features["Financial Features (EPIC 3)"]
        LOAN_FE[loan-eligibility.js]
        CREDIT_FE[credit-analyzer.js]
        EMI_FE[emi-calculator.js]
        ENGINE[financial-engine.js]
        RULES[validation-rules.js]
    end

    subgraph Dashboard["Dashboard (EPIC 2)"]
        DASH_JS[dashboard.js]
        DASH_CSS[dashboard.css]
    end

    DASH --> DASH_JS
    DASH --> LOAN_FE
    DASH --> CREDIT_FE
    DASH --> EMI_FE
    LOAN_FE --> ENGINE
    CREDIT_FE --> ENGINE
    EMI_FE --> ENGINE
    ENGINE --> RULES
```

### 2.2 Backend Components (EPIC 4)

```mermaid
graph TB
    APP[app.py]
    APP --> BLUEPRINT[routes.py Blueprint /api]
    APP --> STATIC[Static File Routes]
    APP --> CORS[Flask-CORS]

    BLUEPRINT --> AUTH[Authentication Routes]
    BLUEPRINT --> LOAN[Loan Eligibility]
    BLUEPRINT --> CREDIT[Credit Analysis]
    BLUEPRINT --> EMI[EMI Calculator]
    BLUEPRINT --> AI[AI Advisor]
    BLUEPRINT --> SHEET[Sheets Integration]
    BLUEPRINT --> HEALTH[Health Check]

    AUTH --> UTILS[utils.py]
    LOAN --> UTILS
    CREDIT --> UTILS
    EMI --> UTILS
    AI --> UTILS
    AI --> REQUESTS[requests → Claude API]
    SHEET --> REQUESTS2[requests → Sheets Webhook]

    UTILS --> CONFIG[config.py]
    UTILS --> DATA[(JSON Data Files)]
```

### 2.3 Integration Layer (EPIC 4)

```mermaid
graph LR
    subgraph ClientIntegration["Client Integration"]
        API_JS[api.js - FinWiseAPI]
        APP_JS[app.js - App Bootstrap]
        AI_JS[ai-service.js]
        SHEETS_JS[sheets-service.js]
        PROMPTS[prompt-templates.js]
    end

    API_JS --> APP_JS
    DASHBOARD[dashboard.js] --> API_JS
    DASHBOARD --> AI_JS
    DASHBOARD --> SHEETS_JS
    AI_JS --> PROMPTS
    SHEETS_JS --> API_JS
```

---

## 3. Data Flow Architecture

### 3.1 Loan Eligibility Flow

```mermaid
sequenceDiagram
    participant U as User
    participant D as Dashboard UI
    participant V as Validation
    participant A as FinWiseAPI
    participant F as Flask API
    participant E as Eligibility Engine
    participant DB as loan_records.json

    U->>D: Submit loan form
    D->>V: Validate inputs
    V-->>D: Validation passed
    D->>A: checkLoanEligibility(payload)
    A->>F: POST /api/loan/eligibility
    F->>E: check_loan_eligibility()
    E-->>F: Eligibility result
    F->>DB: Append record (last 100)
    F-->>A: JSON response envelope
    A-->>D: Eligibility data
    D-->>U: Display result + toast
```

### 3.2 AI Advisor Flow

```mermaid
sequenceDiagram
    participant U as User
    participant D as Dashboard
    participant F as Flask API
    participant C as Claude API
    participant L as Local Fallback

    U->>D: Submit income/expenses/goal
    D->>F: POST /api/ai/advice
    alt Claude API Key configured
        F->>C: POST /v1/messages
        C-->>F: JSON tips array
        F-->>D: source: "claude"
    else No key or API failure
        F->>L: _get_local_ai_tips()
        L-->>F: Rule-based tips
        F-->>D: source: "local"
    end
    D-->>U: Display 5 financial tips
```

### 3.3 Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant L as Login Page
    participant A as FinWiseAPI
    participant F as Flask API
    participant S as Flask Session
    participant DB as users.json

    U->>L: Enter email/password
    L->>A: login({email, password})
    A->>F: POST /api/auth/login
    F->>DB: Find user by email
    F->>F: verify_password()
    F->>S: session["user_id"] = user.id
    F-->>A: User profile (no password)
    A-->>L: Login success
    L->>L: Redirect to dashboard
    Note over S: Cookie sent with credentials: include
```

---

## 4. Static Asset Routing Architecture

Flask `app.py` maps URL prefixes to EPIC folder paths:

| URL Prefix | Source Directory | Content |
|------------|------------------|---------|
| `/pages/` | `04_EPIC_2/.../Responsive Frontend Development/` | HTML pages |
| `/css/` | `04_EPIC_2/.../Glassmorphism Design/` | Core stylesheets |
| `/css-responsive/` | `04_EPIC_2/.../Responsive Frontend Development/` | Responsive CSS |
| `/css-dashboard/` | `04_EPIC_2/.../Dashboard UI/` | Dashboard CSS |
| `/css-features/` | `05_EPIC_3/` | Feature-specific CSS |
| `/js/` | `06_EPIC_4/.../JavaScript Logic/` | API client, app.js |
| `/js-epic3/` | `05_EPIC_3/` | Financial feature JS |
| `/js-ai/` | `06_EPIC_4/.../Claude AI Integration/` | AI service scripts |
| `/js-sheets/` | `06_EPIC_4/.../Google Sheets Integration/` | Sheets service |
| `/components/` | `04_EPIC_2/.../Components/` | UI components |
| `/forms/` | `04_EPIC_2/.../Forms/` | Validation scripts |
| `/assets/` | `04_EPIC_2/.../Components/assets/` | Icons, images |

---

## 5. API Architecture

### REST API Design

- **Style:** RESTful JSON API
- **Prefix:** `/api`
- **Authentication:** Flask server-side sessions (cookie-based)
- **Response Envelope:** `{ success, message, data, timestamp }`
- **CORS:** Configurable origins with credentials support
- **Error Handling:** HTTP status codes + descriptive messages

### Endpoint Groups

```mermaid
graph TB
    API["/api"]
    API --> AUTH["/auth/*"]
    API --> LOAN["/loan/*"]
    API --> CREDIT["/credit/*"]
    API --> EMI["/emi/*"]
    API --> AI["/ai/*"]
    API --> SHEETS["/sheets/*"]
    API --> HEALTH["/health"]

    AUTH --> REG["POST /register"]
    AUTH --> LOG["POST /login"]
    AUTH --> OUT["POST /logout"]
    AUTH --> ME["GET /me"]

    LOAN --> ELIG["POST /eligibility"]
    CREDIT --> ANAL["POST /analyze"]
    EMI --> CALC["POST /calculate"]
    AI --> ADV["POST /advice"]
    SHEETS --> STORE["POST /store"]
    SHEETS --> READ["GET /read"]
```

---

## 6. Business Logic Architecture

### Loan Eligibility Engine

```
Input → Age Check → Income Check → Credit Score Check → EMI Ratio Check → Risk Assessment → Output
```

| Check | Rule | Weight |
|-------|------|--------|
| Age | 21–60 years | 25 points |
| Income | ≥ ₹25,000 | 25 points |
| Credit Score | ≥ 650 | 25 points |
| EMI Ratio | < 50% of income | 25 points |

### Credit Rating Bands

| Band | Range | Risk Level |
|------|-------|------------|
| Poor | 300–579 | High |
| Fair | 580–669 | High |
| Good | 670–739 | Medium |
| Very Good | 740–799 | Low |
| Excellent | 800–900 | Low |

---

## 7. Deployment Architecture

### Development

```mermaid
graph LR
    DEV[Developer Machine]
    DEV --> FLASK[Flask Dev Server :5000]
    FLASK --> BROWSER[Browser localhost:5000]
```

### Production

```mermaid
graph TB
    USER[Users] --> CDN[CDN / Reverse Proxy]
    CDN --> GUNICORN[Gunicorn WSGI]
    GUNICORN --> FLASK[Flask App]
    FLASK --> JSON[(JSON Files)]
    FLASK --> CLAUDE[Claude API]
    FLASK --> SHEETS[Google Sheets]
```

| Component | Technology |
|-----------|------------|
| WSGI Server | Gunicorn 22.0.0 |
| Process Model | Single web dyno (Heroku) |
| Static Files | Served by Flask (no CDN required for demo) |
| Secrets | Environment variables |
| Procfile | `web: gunicorn app:app --bind 0.0.0.0:$PORT` |

---

## 8. Security Architecture

| Layer | Mechanism |
|-------|-----------|
| Authentication | Flask signed sessions, HTTPOnly cookies |
| Password Storage | SHA-256 with random salt |
| API Keys | Server-side only (`.env`, never in frontend) |
| CORS | Configurable origin whitelist |
| Input Validation | Server-side validation in routes + client-side in forms |
| Session | SameSite=Lax cookie policy |

---

## 9. Scalability Considerations

| Current (Demo) | Production Upgrade Path |
|----------------|------------------------|
| JSON file storage | PostgreSQL or MongoDB |
| Single Flask process | Multiple Gunicorn workers |
| In-memory sessions | Redis session store |
| Local static serving | Nginx + CDN for assets |
| Synchronous Claude calls | Async task queue (Celery) |

---

## Related Documents

- [Flowchart](../Flowchart/FLOWCHART.md)
- [Tech Stack](../../03_EPIC_1_Project_Planning_Architecture_Setup/Technology%20Stack%20Selection/TECH_STACK.md)
- [Folder Structure](../../03_EPIC_1_Project_Planning_Architecture_Setup/Folder%20Structure/FOLDER_STRUCTURE.md)
- [API Documentation](../../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md)
