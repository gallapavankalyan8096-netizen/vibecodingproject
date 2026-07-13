# EPIC 1 — Project Planning, Architecture & Setup

This EPIC covers the foundational planning phase of FinWise AI, including project scope definition, folder structure design, technology stack selection, and requirements specification.

---

## Objectives

| # | Objective | Status |
|---|-----------|--------|
| 1 | Define project scope and boundaries | Complete |
| 2 | Design EPIC-based folder structure | Complete |
| 3 | Select and document technology stack | Complete |
| 4 | Write formal requirements specification | Complete |
| 5 | Establish development workflow | Complete |

---

## Deliverables

| Document | Location | Description |
|----------|----------|-------------|
| Project Scope | [PROJECT_SCOPE.md](Define%20Project%20Scope%20%26%20Workflow/PROJECT_SCOPE.md) | Goals, boundaries, stakeholders |
| Folder Structure | [FOLDER_STRUCTURE.md](Folder%20Structure/FOLDER_STRUCTURE.md) | Complete directory map |
| Tech Stack | [TECH_STACK.md](Technology%20Stack%20Selection/TECH_STACK.md) | Technology decisions and rationale |
| Requirements Spec | [REQUIREMENTS_SPECIFICATION.md](Documentation/REQUIREMENTS_SPECIFICATION.md) | Formal functional/non-functional requirements |

---

## EPIC 1 Activities

```mermaid
flowchart LR
    A[Define Scope] --> B[Select Tech Stack]
    B --> C[Design Folder Structure]
    C --> D[Write Requirements Spec]
    D --> E[Review & Approve]
    E --> F[Begin EPIC 2 Frontend]
```

---

## Key Decisions Made in EPIC 1

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Architecture | Monolithic Flask | Simplicity for academic/demo project |
| Frontend | Vanilla JS (no framework) | No build step, easy to understand |
| Database | JSON files | Zero setup, portable, sufficient for demo |
| AI Provider | Claude (Anthropic) | High-quality financial advice generation |
| Data Export | Google Sheets webhook | Familiar spreadsheet interface for records |
| UI Style | Glassmorphism dark theme | Modern, distinctive financial app aesthetic |
| Project Organization | 8 EPIC folders | Academic project structure requirement |

---

## Dependencies

| Dependency | Required Before |
|------------|-----------------|
| Python 3.10+ | All backend development |
| Requirements analysis | Scope definition |
| Tech stack selection | Folder structure design |
| Architecture approval | Frontend and backend development |

---

## Success Criteria

- [x] Project scope documented and approved
- [x] Folder structure created with all EPIC directories
- [x] Technology stack documented with rationale
- [x] Requirements specification covers all features
- [x] Architecture diagrams created
- [x] Development environment setup guide written

---

## Next EPIC

After completing EPIC 1, development proceeds to:

**EPIC 2 — Frontend UI Development** (`04_EPIC_2_Frontend_UI_Development/`)
- Glassmorphism design system
- Landing, login, register pages
- Dashboard UI with responsive layout

---

## Related Documentation

- [Pre-requisites README](../01_Pre-requisites/README.md)
- [Project Workflow](../02_Project_Workflow/README.md)
- [Architecture](../02_Project_Workflow/Architecture%20Diagram/ARCHITECTURE.md)
