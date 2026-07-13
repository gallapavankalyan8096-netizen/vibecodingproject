# FinWise AI — Project Workflow

This section documents the end-to-end workflow, architecture, visual design process, and development timeline for the FinWise AI platform.

---

## Workflow Overview

FinWise AI follows a structured EPIC-based development methodology, progressing from prerequisites through planning, UI development, core features, integration, testing, and conclusion.

```mermaid
flowchart LR
    A[01 Pre-requisites] --> B[02 Project Workflow]
    B --> C[03 EPIC 1 Planning]
    C --> D[04 EPIC 2 Frontend UI]
    D --> E[05 EPIC 3 Financial Features]
    E --> F[06 EPIC 4 Integration]
    F --> G[07 EPIC 5 Testing]
    G --> H[08 Conclusion]
```

---

## Development Phases

| Phase | EPIC | Deliverables |
|-------|------|--------------|
| **Foundation** | 01 Pre-requisites | Environment setup, requirements, references |
| **Planning** | 02 Project Workflow | Architecture, flowcharts, wireframes, timeline |
| **Architecture** | 03 EPIC 1 | Scope, folder structure, tech stack, specs |
| **UI Development** | 04 EPIC 2 | Glassmorphism design, responsive pages, dashboard |
| **Core Features** | 05 EPIC 3 | Loan eligibility, credit analyzer, EMI calculator |
| **Integration** | 06 EPIC 4 | Flask API, Claude AI, Google Sheets, client logic |
| **Quality Assurance** | 07 EPIC 5 | Functional tests, responsive tests, deployment |
| **Delivery** | 08 Conclusion | Project summary, future enhancements |

---

## User Journey Workflow

```mermaid
flowchart TD
    Start([User visits FinWise AI]) --> Landing[Landing Page]
    Landing --> Choice{Authenticated?}
    Choice -->|No| Register[Register / Login]
    Choice -->|Yes| Dashboard[Dashboard]
    Register --> Dashboard
    Dashboard --> Tools{Select Tool}
    Tools --> Loan[Loan Eligibility]
    Tools --> Credit[Credit Analysis]
    Tools --> EMI[EMI Calculator]
    Tools --> AI[AI Advisor]
    Loan --> API[Flask REST API]
    Credit --> API
    EMI --> API
    AI --> API
    API --> Sheets[Google Sheets / Local JSON]
    API --> Response[Display Results]
    Response --> Dashboard
```

---

## Request/Response Workflow

1. **User Input** — Form submission on dashboard panel
2. **Client Validation** — `validation.js` and `validation-rules.js` validate inputs
3. **API Call** — `FinWiseAPI` client sends JSON to Flask endpoint
4. **Server Processing** — Business logic in `utils.py` / `routes.py`
5. **External Integration** — Optional Claude API or Sheets webhook
6. **Data Persistence** — JSON files updated with assessment records
7. **UI Update** — Dashboard panels render results with toast notifications

---

## Documents in This Section

| Document | Description |
|----------|-------------|
| [ARCHITECTURE.md](Architecture%20Diagram/ARCHITECTURE.md) | System architecture with Mermaid diagrams |
| [FLOWCHART.md](Flowchart/FLOWCHART.md) | Detailed process flowcharts |
| [TIMELINE.md](Timeline/TIMELINE.md) | Development timeline and milestones |
| [WIREFRAMES.md](Wireframes/WIREFRAMES.md) | UI wireframe descriptions and layouts |

---

## Key Workflow Decisions

| Decision | Rationale |
|----------|-----------|
| Single Flask server | Serves API and static assets; no separate frontend build |
| JSON file storage | Simple, portable, suitable for demo/education scale |
| Session-based auth | Cookie credentials work with same-origin Fetch API |
| Claude with local fallback | AI features work without API key dependency |
| Sheets with local fallback | Record persistence works offline or without Google setup |
| EPIC folder structure | Clear separation of concerns for academic project organization |

---

## Collaboration Workflow

```mermaid
flowchart LR
    Dev[Developer] --> Code[Write Code in EPIC folders]
    Code --> Test[Run pytest + Manual UI tests]
    Test --> Doc[Update Documentation]
    Doc --> Review[Code Review]
    Review --> Deploy[Deploy via Gunicorn/Heroku]
```

---

## Related Documentation

- [Project Scope](../03_EPIC_1_Project_Planning_Architecture_Setup/Define%20Project%20Scope%20%26%20Workflow/PROJECT_SCOPE.md)
- [Main README](../01_Pre-requisites/README.md)
- [API Documentation](../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md)
