# FinWise AI — Project Scope & Workflow

Formal definition of project scope, objectives, boundaries, stakeholders, and development workflow for FinWise AI.

---

## 1. Project Vision

**FinWise AI** is an intelligent financial advisory web platform that empowers users to make informed borrowing and financial planning decisions through automated loan eligibility assessment, credit score analysis, EMI calculation, and AI-powered personalized advice.

### Vision Statement

> To democratize access to financial decision-making tools by combining rule-based financial logic with AI-powered advisory in an accessible, beautiful web interface.

---

## 2. Project Objectives

| # | Objective | Measurable Outcome |
|---|-----------|-------------------|
| O1 | Provide instant loan eligibility assessment | API response < 2 seconds with clear approve/reject |
| O2 | Analyze credit scores with actionable guidance | 5+ suggestions per analysis |
| O3 | Calculate accurate EMI with amortization | Standard reducing-balance formula |
| O4 | Deliver AI financial advice | 5 prioritized tips per request |
| O5 | Persist assessment records | Google Sheets or local JSON storage |
| O6 | Deliver modern responsive UI | Works on desktop, tablet, and mobile |
| O7 | Provide secure user authentication | Session-based login with demo account |

---

## 3. Scope Definition

### In Scope

| Category | Features |
|----------|----------|
| **Authentication** | Register, login, logout, session management, demo account |
| **Loan Eligibility** | Income, age, credit score, EMI ratio validation |
| **Credit Analysis** | Score classification (300–900), risk meter, suggestions |
| **EMI Calculator** | EMI, total interest, amortization schedule |
| **AI Advisor** | Claude AI integration with local fallback |
| **Data Storage** | JSON file persistence, Google Sheets export |
| **Frontend** | Landing, login, register, dashboard pages |
| **UI Design** | Glassmorphism dark theme, responsive layout |
| **API** | RESTful JSON API with 11 endpoints |
| **Testing** | pytest functional tests, responsive test plan |
| **Deployment** | Gunicorn production server, Heroku Procfile |
| **Documentation** | 20+ markdown documents across all EPICs |

### Out of Scope

| Feature | Reason |
|---------|--------|
| Real credit bureau integration (CIBIL) | Requires licensed API access |
| Actual loan disbursement | Not a lending platform |
| Payment processing | No monetary transactions |
| Mobile native apps | Web-only in v1.0 |
| Multi-language support | English only in v1.0 |
| Real-time chat support | Future enhancement |
| Admin panel | Future enhancement |
| Email notifications | Future enhancement |
| OAuth social login | Future enhancement |
| Blockchain/crypto features | Not relevant to scope |

---

## 4. Stakeholders

| Stakeholder | Role | Interest |
|-------------|------|----------|
| End Users | Borrowers, financial planners | Loan eligibility, credit insights |
| Developers | Project builders | Clean architecture, documentation |
| Educators | Academic evaluators | EPIC structure, completeness |
| Financial Advisors | Domain experts | Accurate calculations, useful AI tips |

---

## 5. User Personas

### Persona 1: Raj — First-Time Borrower

| Attribute | Detail |
|-----------|--------|
| Age | 28 |
| Income | ₹45,000/month |
| Goal | Check if eligible for ₹15L home loan |
| Pain Point | Unclear about credit requirements |
| Uses | Loan Eligibility, Credit Analysis |

### Persona 2: Priya — Financial Planner

| Attribute | Detail |
|-----------|--------|
| Age | 35 |
| Income | ₹80,000/month |
| Goal | Plan savings and compare EMI options |
| Pain Point | Needs quick calculations and AI guidance |
| Uses | EMI Calculator, AI Advisor |

### Persona 3: Demo User — Evaluator

| Attribute | Detail |
|-----------|--------|
| Email | demo@finwise.ai |
| Goal | Quickly evaluate all platform features |
| Uses | All tools via pre-configured demo account |

---

## 6. Development Workflow

### EPIC-Based Workflow

```mermaid
flowchart TD
    EPIC1[EPIC 1: Planning] --> EPIC2[EPIC 2: Frontend UI]
    EPIC2 --> EPIC3[EPIC 3: Financial Features]
    EPIC3 --> EPIC4[EPIC 4: Integration]
    EPIC4 --> EPIC5[EPIC 5: Testing & Deploy]
    EPIC5 --> EPIC8[EPIC 8: Conclusion]
```

### Feature Development Workflow

For each feature:

1. **Design** — Wireframe and component specification
2. **Frontend** — HTML/CSS/JS implementation
3. **Backend** — Flask route and business logic
4. **Integration** — Connect frontend to API via `FinWiseAPI`
5. **Test** — pytest endpoint test + manual UI verification
6. **Document** — Update API docs and user guides

### Git Workflow

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code |
| `feature/*` | Individual feature development |
| `fix/*` | Bug fixes |
| `docs/*` | Documentation updates |

Commit convention: `type(scope): description` (see [GitHub README](../../07_EPIC_5_Testing_Deployment/GitHub/README.md))

---

## 7. Constraints

| Constraint | Impact |
|------------|--------|
| No real database | JSON file storage limits scale |
| Demo-scale auth | SHA-256 hashing, not bcrypt/production-grade |
| Optional API keys | Claude and Sheets features degrade gracefully |
| Single server | No horizontal scaling in v1.0 |
| Academic timeline | 12-week development window |

---

## 8. Assumptions

| # | Assumption |
|---|------------|
| A1 | Users have modern browsers with JavaScript enabled |
| A2 | Users access the app via Flask server (not file://) |
| A3 | Credit scores are self-reported (not verified) |
| A4 | Income figures are self-reported monthly gross income |
| A5 | Indian financial context (₹, 10-digit phone, CIBIL-style scores) |
| A6 | English language interface sufficient for target audience |

---

## 9. Acceptance Criteria

| Feature | Acceptance Criteria |
|---------|-------------------|
| Loan Eligibility | Correctly approves/rejects based on 4 business rules |
| Credit Analysis | Returns correct band for any score 300–900 |
| EMI Calculator | Matches standard amortization formula |
| AI Advisor | Returns exactly 5 tips with priority levels |
| Authentication | Demo login works; sessions persist across requests |
| Dashboard | All 4 tool panels functional with API integration |
| Responsive | Usable on 320px to 1920px viewport widths |
| API Health | `/api/health` returns integration status |
| Tests | All pytest tests pass |
| Documentation | All 20 documentation files complete |

---

## 10. Risk Register

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Claude API unavailable | Medium | Low | Local fallback tips |
| Google Sheets webhook fails | Medium | Low | Local JSON storage |
| Browser compatibility issues | Low | Medium | Responsive test plan |
| Scope creep | Medium | High | Strict out-of-scope list |
| Security vulnerabilities | Low | High | Server-side API keys, input validation |

---

## Related Documents

- [Requirements Specification](../Documentation/REQUIREMENTS_SPECIFICATION.md)
- [Tech Stack](../Technology%20Stack%20Selection/TECH_STACK.md)
- [Timeline](../../02_Project_Workflow/Timeline/TIMELINE.md)
- [Future Enhancements](../../08_Conclusion/Presentation/FUTURE_ENHANCEMENTS.md)
