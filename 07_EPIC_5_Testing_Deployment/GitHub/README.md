# FinWise AI — GitHub Repository Guide

Version control conventions, commit structure, branching strategy, and repository organization for the FinWise AI project.

---

## Repository Structure

The FinWise AI project is organized as an EPIC-based monorepo within the `project/` directory:

```
project/
├── 01_Pre-requisites/
├── 02_Project_Workflow/
├── 03_EPIC_1_Project_Planning_Architecture_Setup/
├── 04_EPIC_2_Frontend_UI_Development/
├── 05_EPIC_3_Core_Financial_Feature_Development/
├── 06_EPIC_4_Client_Logic_Integration/
├── 07_EPIC_5_Testing_Deployment/
└── 08_Conclusion/
```

---

## Branching Strategy

### Main Branches

| Branch | Purpose | Protection |
|--------|---------|------------|
| `main` | Production-ready, stable code | Protected — requires review |
| `develop` | Integration branch for features | Optional for team projects |

### Supporting Branches

| Pattern | Purpose | Example |
|---------|---------|---------|
| `feature/<epic>-<description>` | New feature development | `feature/epic4-flask-api` |
| `fix/<description>` | Bug fixes | `fix/emi-calculation-rounding` |
| `docs/<description>` | Documentation updates | `docs/api-documentation` |
| `test/<description>` | Test additions | `test/loan-eligibility-cases` |
| `refactor/<description>` | Code refactoring | `refactor/extract-validation` |

### Branch Lifecycle

```mermaid
gitGraph
    commit id: "initial"
    branch feature/epic2-dashboard
    checkout feature/epic2-dashboard
    commit id: "dashboard UI"
    commit id: "dashboard CSS"
    checkout main
    merge feature/epic2-dashboard id: "merge dashboard"
    branch feature/epic4-api
    checkout feature/epic4-api
    commit id: "flask routes"
    commit id: "api client"
    checkout main
    merge feature/epic4-api id: "merge API"
```

---

## Commit Message Convention

### Format

```
type(scope): concise description

[optional body]

[optional footer]
```

### Types

| Type | When to Use | Example |
|------|-------------|---------|
| `feat` | New feature | `feat(loan): add eligibility checker endpoint` |
| `fix` | Bug fix | `fix(emi): correct zero-interest calculation` |
| `docs` | Documentation only | `docs(api): add endpoint reference` |
| `style` | Formatting, CSS (no logic change) | `style(dashboard): adjust glass card padding` |
| `refactor` | Code restructuring | `refactor(utils): extract validation helpers` |
| `test` | Adding/updating tests | `test(api): add credit analyze test case` |
| `chore` | Build, config, dependencies | `chore(deps): pin Flask 3.0.3` |
| `perf` | Performance improvement | `perf(api): cache credit band lookup` |

### Scopes

| Scope | Area |
|-------|------|
| `auth` | Authentication (login, register, session) |
| `loan` | Loan eligibility module |
| `credit` | Credit score analyzer |
| `emi` | EMI calculator |
| `ai` | Claude AI integration |
| `sheets` | Google Sheets integration |
| `api` | Flask API (routes, utils, config) |
| `dashboard` | Dashboard UI |
| `ui` | General frontend (landing, login, register) |
| `css` | Stylesheets |
| `deploy` | Deployment configuration |
| `test` | Testing infrastructure |

---

## Commit Structure by EPIC

### EPIC 1 — Planning (Documentation Commits)

```
docs(scope): define project scope and workflow boundaries
docs(structure): create EPIC-based folder structure
docs(tech): document technology stack selection rationale
docs(spec): write formal requirements specification
docs(arch): add system architecture diagrams
```

### EPIC 2 — Frontend UI

```
feat(ui): create glassmorphism design system
feat(ui): build landing page with hero and feature grid
feat(ui): implement login and register pages
feat(dashboard): create dashboard layout with stat cards
feat(components): add navbar, toast, and loader components
style(css): add responsive breakpoints and animations
style(css): implement dark theme glass card effects
```

### EPIC 3 — Financial Features

```
feat(loan): implement loan eligibility checker module
feat(credit): add credit score analyzer with risk meter
feat(emi): build EMI calculator with amortization schedule
feat(engine): create financial-engine.js core module
feat(validation): add validation-rules.js input validators
chore(data): add sample financial data JSON
```

### EPIC 4 — Integration

```
feat(api): create Flask app with static asset routing
feat(api): implement authentication endpoints
feat(api): add loan eligibility REST endpoint
feat(api): add credit analysis REST endpoint
feat(api): add EMI calculation REST endpoint
feat(ai): integrate Claude AI financial advisor
feat(sheets): add Google Sheets webhook integration
feat(client): create FinWiseAPI REST client
feat(dashboard): wire dashboard panels to API
chore(config): add .env.example and config.py
```

### EPIC 5 — Testing & Deployment

```
test(api): add pytest functional test suite
test(api): add demo user login test
docs(test): create responsive testing plan
chore(deploy): add Gunicorn Procfile
chore(deploy): add production requirements.txt
chore(deploy): add .gitignore for Python artifacts
```

### EPIC 8 — Conclusion

```
docs(summary): write project summary report
docs(roadmap): document future enhancements
docs(readme): complete all 20 documentation files
```

---

## Example Commit History

A well-structured commit history for FinWise AI:

```
docs(readme): add main project README with quick start guide
docs(env): create environment setup guide
docs(install): write software installation guide
docs(req): document hardware and software requirements
docs(refs): add technology references

docs(arch): add system architecture with mermaid diagrams
docs(flow): create process flowcharts for all features
docs(timeline): document 12-week development timeline
docs(wire): add UI wireframe documentation

feat(ui): create glassmorphism CSS design system
feat(ui): build index.html landing page
feat(ui): implement login.html with form validation
feat(ui): implement register.html with validation
feat(dashboard): create dashboard.html with 4 tool panels
feat(components): add reusable navbar, toast, loader

feat(engine): implement financial calculation engine
feat(loan): add loan eligibility checker
feat(credit): add credit score analyzer
feat(emi): add EMI calculator with schedule

feat(api): create Flask application entry point
feat(api): implement REST API routes blueprint
feat(api): add business logic utilities
feat(ai): integrate Claude AI with local fallback
feat(sheets): add Google Sheets webhook storage
feat(client): create FinWiseAPI JavaScript client
feat(dashboard): connect dashboard to backend API

test(api): add comprehensive pytest test suite
chore(deploy): configure Gunicorn production server
docs(api): write complete API documentation
docs(summary): write final project summary
docs(roadmap): document future enhancement plans
```

---

## Files to Commit

### Always Commit

- Source code (`.py`, `.js`, `.html`, `.css`)
- Documentation (`.md`)
- Configuration templates (`.env.example`)
- Test files (`test_api.py`)
- Deployment config (`Procfile`, `requirements.txt`)
- Assets (`logo.svg`)
- Sample data (`sample-data.json`, `users.json`)

### Never Commit

| File/Pattern | Reason |
|--------------|--------|
| `.env` | Contains API keys and secrets |
| `venv/` | Virtual environment (reproducible via requirements.txt) |
| `__pycache__/` | Python bytecode |
| `*.pyc` | Compiled Python |
| `.DS_Store` | macOS system file |
| `Thumbs.db` | Windows system file |
| `sheet_exports.json` | Runtime-generated data (optional) |

### .gitignore

```
# Python
__pycache__/
*.pyc
venv/
.env

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# Runtime data (optional — may commit for demo)
# data/sheet_exports.json
```

---

## Pull Request Guidelines

### PR Title Format

```
type(scope): brief description
```

### PR Description Template

```markdown
## Summary
- Bullet point describing changes
- Another key change

## EPIC
EPIC 4 — Client Logic Integration

## Test Plan
- [ ] API health check passes
- [ ] Demo login works (demo@finwise.ai / demo123)
- [ ] Affected endpoint tested manually
- [ ] pytest tests pass
- [ ] Responsive layout verified

## Screenshots
(If UI changes)
```

### Review Checklist

- [ ] Code follows existing conventions (IIFE modules, Flask blueprints)
- [ ] No secrets or API keys in committed files
- [ ] API changes documented in API_DOCUMENTATION.md
- [ ] Tests added or updated for API changes
- [ ] No unrelated changes in the PR

---

## Tagging & Releases

### Version Tags

| Tag | Milestone |
|-----|-----------|
| `v0.1.0` | EPIC 1–2 complete (UI only) |
| `v0.5.0` | EPIC 3 complete (financial features) |
| `v1.0.0` | Full integration, testing, documentation |

### Creating a Release

```bash
git tag -a v1.0.0 -m "FinWise AI v1.0.0 — Full release"
git push origin v1.0.0
```

---

## Collaboration Workflow

```mermaid
flowchart TD
    A[Pick task from EPIC] --> B[Create feature branch]
    B --> C[Implement changes]
    C --> D[Write/update tests]
    D --> E[Update documentation]
    E --> F[Commit with conventional message]
    F --> G[Push branch]
    G --> H[Create Pull Request]
    H --> I[Code Review]
    I --> J{Approved?}
    J -->|Yes| K[Merge to main]
    J -->|No| C
    K --> L[Delete feature branch]
```

---

## Related Documents

- [Deployment Configuration](../Deployment/Procfile)
- [Project Scope](../../03_EPIC_1_Project_Planning_Architecture_Setup/Define%20Project%20Scope%20%26%20Workflow/PROJECT_SCOPE.md)
- [Folder Structure](../../03_EPIC_1_Project_Planning_Architecture_Setup/Folder%20Structure/FOLDER_STRUCTURE.md)
