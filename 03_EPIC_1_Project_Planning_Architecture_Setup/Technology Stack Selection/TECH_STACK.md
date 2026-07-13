# FinWise AI — Technology Stack Selection

Documentation of technology choices, evaluation criteria, and rationale for every layer of the FinWise AI platform.

---

## Stack Overview

```mermaid
graph TB
    subgraph Presentation["Presentation Layer"]
        HTML[HTML5]
        CSS[CSS3 + Glassmorphism]
        JS[Vanilla JavaScript ES6+]
    end

    subgraph Application["Application Layer"]
        FLASK[Flask 3.0.3]
        CORS[Flask-CORS]
        GUNICORN[Gunicorn WSGI]
    end

    subgraph Integration["Integration Layer"]
        REQUESTS[requests 2.32.3]
        CLAUDE[Claude AI API]
        SHEETS[Google Apps Script]
    end

    subgraph Data["Data Layer"]
        JSON[JSON File Storage]
        DOTENV[python-dotenv]
    end

    Presentation --> Application
    Application --> Integration
    Application --> Data
```

---

## 1. Frontend Technologies

### 1.1 HTML5

| Attribute | Detail |
|-----------|--------|
| Version | HTML5 (Living Standard) |
| Role | Semantic page structure |
| Files | `index.html`, `login.html`, `register.html`, `dashboard.html` |

**Why HTML5:**
- No build step required
- Semantic elements (`<main>`, `<section>`, `<article>`) for accessibility
- Native form validation attributes
- Universal browser support

### 1.2 CSS3

| Attribute | Detail |
|-----------|--------|
| Approach | Custom CSS with CSS Custom Properties |
| Design System | Glassmorphism dark theme |
| Key Files | `style.css`, `glassmorphism.css`, `responsive.css`, `animations.css` |

**Why Custom CSS (not Tailwind/Bootstrap):**
- Full control over glassmorphism effects (`backdrop-filter`)
- No CSS framework dependency or build pipeline
- Lightweight — only styles actually used
- Educational value — demonstrates raw CSS proficiency

**CSS Features Used:**

| Feature | Usage |
|---------|-------|
| CSS Grid | Dashboard layout, feature grid |
| Flexbox | Navbar, form rows, stat cards |
| Custom Properties | Theme colors, spacing, breakpoints |
| `backdrop-filter` | Glass card blur effects |
| Media Queries | Responsive breakpoints (480, 768, 1200px) |
| CSS Animations | Page transitions, loader spinner |
| `clamp()` | Fluid typography |

### 1.3 Vanilla JavaScript (ES6+)

| Attribute | Detail |
|-----------|--------|
| Version | ES6+ (ES2015 and later) |
| Module Pattern | IIFE with `window` namespace |
| Key APIs | Fetch, async/await, template literals |

**Why Vanilla JS (not React/Vue/Angular):**
- Zero build tooling (no webpack, vite, npm)
- Direct integration with Flask static serving
- IIFE modules provide clean namespacing (`FinWiseAPI`, `FinancialEngine`)
- Suitable for project scale (4 pages, ~15 JS files)
- Faster initial development without framework learning curve

**JavaScript Architecture:**

| Module | Namespace | Purpose |
|--------|-----------|---------|
| `api.js` | `window.FinWiseAPI` | REST API client |
| `financial-engine.js` | `window.FinancialEngine` | Client-side calculations |
| `validation-rules.js` | `window.ValidationRules` | Input validation |
| `dashboard.js` | Dashboard controller | Panel management |
| `navbar.js` | Navbar component | Navigation rendering |
| `toast.js` | Toast system | Notifications |
| `loader.js` | Page loader | Boot animation |

### 1.4 External Frontend Libraries

| Library | Version | CDN | Purpose |
|---------|---------|-----|---------|
| Font Awesome | 6.5.1 | cdnjs | Icons |
| Google Fonts (Inter) | — | fonts.googleapis.com | Typography |

---

## 2. Backend Technologies

### 2.1 Python

| Attribute | Detail |
|-----------|--------|
| Version | 3.10 – 3.12 |
| Role | Server-side runtime |

**Why Python:**
- Readable syntax for financial calculations
- Rich ecosystem for web development (Flask)
- Standard in data science and fintech education
- `pytest` for testing

### 2.2 Flask

| Attribute | Detail |
|-----------|--------|
| Version | 3.0.3 |
| Role | Web framework, REST API, static file server |

**Why Flask (not Django/FastAPI):**
- Lightweight — minimal boilerplate for 11 API endpoints
- Built-in static file serving eliminates need for separate web server
- Flask sessions for simple cookie-based auth
- Blueprint pattern for organized route modules
- Easy to understand for academic projects

**Flask Features Used:**

| Feature | Usage |
|---------|-------|
| Blueprints | `api` blueprint with `/api` prefix |
| Sessions | Cookie-based user authentication |
| `send_from_directory` | Static asset serving from EPIC folders |
| `jsonify` | JSON API responses |
| `request` | JSON body parsing |
| CORS (flask-cors) | Cross-origin support with credentials |

### 2.3 Python Dependencies

| Package | Version | Purpose | Alternative Considered |
|---------|---------|---------|----------------------|
| Flask | 3.0.3 | Web framework | FastAPI (rejected: overkill) |
| flask-cors | 4.0.1 | CORS middleware | Manual headers (rejected: error-prone) |
| requests | 2.32.3 | HTTP client | httpx (rejected: unnecessary) |
| python-dotenv | 1.0.1 | Env config | os.environ only (rejected: less convenient) |
| gunicorn | 22.0.0 | WSGI server | uWSGI (rejected: more complex) |

---

## 3. Data Storage

### 3.1 JSON File Storage

| Attribute | Detail |
|-----------|--------|
| Format | UTF-8 JSON with 2-space indentation |
| Location | `API Services/data/` |
| Files | `users.json`, `loan_records.json`, `credit_reports.json` |

**Why JSON Files (not PostgreSQL/MongoDB):**
- Zero database setup or migration
- Human-readable for debugging and demos
- Portable — copy files to move data
- Sufficient for demo/education scale (< 1000 records)
- No ORM complexity

**Production Upgrade Path:** PostgreSQL with SQLAlchemy ORM

---

## 4. External Integrations

### 4.1 Claude AI (Anthropic)

| Attribute | Detail |
|-----------|--------|
| API | Messages API (`/v1/messages`) |
| Model | `claude-sonnet-4-20250514` |
| Auth | `x-api-key` header |
| Fallback | Local rule-based tips |

**Why Claude (not OpenAI GPT):**
- Strong structured JSON output for financial tips
- Anthropic's safety focus aligns with financial advice
- Competitive pricing for educational use
- Graceful fallback when unavailable

### 4.2 Google Sheets

| Attribute | Detail |
|-----------|--------|
| Method | Apps Script Web App webhook |
| Auth | Deployment URL (server-side only) |
| Fallback | Local `sheet_exports.json` |

**Why Google Sheets (not direct Sheets API):**
- No OAuth flow complexity
- Familiar spreadsheet interface for non-technical users
- Apps Script handles append operations simply
- Webhook pattern keeps credentials server-side

---

## 5. Testing & Deployment

| Technology | Purpose |
|------------|---------|
| pytest | API functional testing |
| Flask test client | In-process API testing |
| Gunicorn | Production WSGI server |
| Heroku Procfile | Platform deployment |
| Chrome DevTools | Responsive testing |

---

## 6. Development Tools

| Tool | Purpose |
|------|---------|
| VS Code / Cursor | IDE with Python extension |
| Git | Version control |
| curl / Postman | API testing |
| Chrome DevTools | Responsive design testing |
| Python venv | Dependency isolation |

---

## 7. Technology Evaluation Matrix

| Criteria | Flask + Vanilla JS | Django + React | FastAPI + Vue |
|----------|-------------------|----------------|---------------|
| Setup complexity | ★★★★★ Low | ★★☆☆☆ High | ★★★☆☆ Medium |
| Build tooling | None required | Webpack/Vite needed | Vite needed |
| Learning curve | ★★★★★ Gentle | ★★☆☆☆ Steep | ★★★☆☆ Medium |
| Project fit | ★★★★★ Perfect | ★★☆☆☆ Over-engineered | ★★★☆☆ Over-engineered |
| Static serving | Built-in | Requires config | Requires config |
| Auth simplicity | Flask sessions | Django auth system | JWT needed |
| Documentation | ★★★★★ Extensive | ★★★★☆ Good | ★★★☆☆ Growing |

**Selected:** Flask + Vanilla JS — best fit for project scale, academic requirements, and zero-build-step constraint.

---

## 8. Security Stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Password hashing | SHA-256 + salt | Demo-grade; upgrade to bcrypt for production |
| Session management | Flask signed cookies | HTTPOnly, SameSite=Lax |
| API key storage | `.env` file | Never committed to Git |
| Input validation | Server + client side | Defense in depth |
| CORS | flask-cors | Configurable origins |

---

## 9. Version Pinning Strategy

All Python dependencies are pinned to specific versions in `requirements.txt` to ensure reproducible builds:

```
Flask==3.0.3
flask-cors==4.0.1
requests==2.32.3
python-dotenv==1.0.1
gunicorn==22.0.0
```

Frontend CDN libraries use specific version URLs (Font Awesome 6.5.1).

---

## Related Documents

- [Architecture](../../02_Project_Workflow/Architecture%20Diagram/ARCHITECTURE.md)
- [Requirements Specification](../Documentation/REQUIREMENTS_SPECIFICATION.md)
- [References](../../01_Pre-requisites/References/REFERENCES.md)
