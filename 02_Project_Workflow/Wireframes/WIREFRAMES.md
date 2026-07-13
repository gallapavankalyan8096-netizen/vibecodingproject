# FinWise AI — Wireframes

UI wireframe documentation describing page layouts, component placement, and responsive behavior for all FinWise AI screens.

---

## Design System

| Property | Value |
|----------|-------|
| Theme | Dark mode (`data-theme="dark"`) |
| Style | Glassmorphism (frosted glass cards) |
| Font | Inter (Google Fonts) |
| Icons | Font Awesome 6.5 |
| Primary Colors | Blue (#3B82F6), Teal (#14B8A6), Green (#22C55E), Purple (#A855F7) |
| Background | Dark gradient with subtle mesh pattern |

---

## 1. Landing Page (`index.html`)

### Desktop Layout (≥ 1200px)

```
┌─────────────────────────────────────────────────────────────────┐
│  [Logo] FinWise AI          Home  Features  Login  Register    │ ← Navbar
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│              ┌─────────────────────────────────────┐            │
│              │  ✨ AI-Powered Finance                │            │
│              │                                     │            │
│              │  Intelligent Loan Eligibility,      │            │ ← Hero Section
│              │  Credit Analysis & Financial        │   (glass-card)
│              │  Advisory                           │            │
│              │                                     │            │
│              │  [Get Started]  [Sign In]         │            │
│              │                                     │            │
│              │  98% Accuracy | 5+ Tools | 24/7    │            │
│              └─────────────────────────────────────┘            │
│                                                                 │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────┐│
│  │ 💰 Loan      │ │ 📊 Credit    │ │ 🧮 EMI       │ │ 🤖 AI  ││ ← Feature Grid
│  │ Eligibility  │ │ Analysis     │ │ Calculator   │ │Advisor ││   (4 cards)
│  └──────────────┘ └──────────────┘ └──────────────┘ └────────┘│
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│              FinWise AI © 2026                                  │ ← Footer
└─────────────────────────────────────────────────────────────────┘
```

### Mobile Layout (< 480px)

```
┌──────────────────────┐
│ ☰  FinWise AI       │ ← Collapsed navbar
├──────────────────────┤
│ ┌──────────────────┐ │
│ │ Hero (stacked)   │ │
│ │ [Get Started]    │ │
│ │ [Sign In]        │ │
│ │ Stats (stacked)  │ │
│ └──────────────────┘ │
│ ┌──────────────────┐ │
│ │ Loan Eligibility │ │ ← Single column
│ └──────────────────┘ │   feature cards
│ ┌──────────────────┐ │
│ │ Credit Analysis  │ │
│ └──────────────────┘ │
│ ┌──────────────────┐ │
│ │ EMI Calculator   │ │
│ └──────────────────┘ │
│ ┌──────────────────┐ │
│ │ AI Advisor       │ │
│ └──────────────────┘ │
├──────────────────────┤
│ © 2026 FinWise AI   │
└──────────────────────┘
```

---

## 2. Login Page (`login.html`)

### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  [Logo] FinWise AI                              [Register →]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│                    ┌───────────────────────┐                    │
│                    │  🔐 Sign In           │                    │
│                    │                       │                    │
│                    │  Email                │                    │
│                    │  [________________]   │                    │ ← Centered
│                    │                       │   glass-card form
│                    │  Password             │                    │
│                    │  [________________]   │                    │
│                    │                       │                    │
│                    │  [    Sign In    ]    │                    │
│                    │                       │                    │
│                    │  Don't have account?  │                    │
│                    │  Register here        │                    │
│                    └───────────────────────┘                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Form Fields

| Field | Type | Validation |
|-------|------|------------|
| Email | email | Required, valid format |
| Password | password | Required, min 6 chars |

**Demo hint:** `demo@finwise.ai` / `demo123`

---

## 3. Register Page (`register.html`)

### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  [Logo] FinWise AI                                  [Login →]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│                    ┌───────────────────────┐                    │
│                    │  👤 Create Account    │                    │
│                    │                       │                    │
│                    │  Full Name            │                    │
│                    │  [________________]   │                    │
│                    │                       │                    │
│                    │  Email                │                    │
│                    │  [________________]   │                    │
│                    │                       │                    │
│                    │  Phone (10 digits)    │                    │
│                    │  [________________]   │                    │
│                    │                       │                    │
│                    │  Password             │                    │
│                    │  [________________]   │                    │
│                    │                       │                    │
│                    │  [   Register    ]    │                    │
│                    └───────────────────────┘                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Dashboard Page (`dashboard.html`)

### Desktop Layout (≥ 1200px)

```
┌─────────────────────────────────────────────────────────────────┐
│  [Logo] FinWise AI    Dashboard    [User ▼]    [Logout]        │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ [Avatar] Welcome back, Demo User                            │ │
│ │ demo@finwise.ai                                             │ │ ← Header
│ │ API: ● Online  Claude: ● Ready  Sheets: ● Local           │   (status badges)
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│ │Eligibility│ │Credit    │ │Last EMI  │ │Income    │           │ ← Stats Grid
│ │ Approved │ │ 720      │ │ ₹19,500  │ │ ₹50,000  │           │   (4 stat cards)
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
│                                                                 │
│ ┌─────────────────────────┐ ┌─────────────────────────┐        │
│ │ 💰 Loan Eligibility     │ │ 📊 Credit Analysis      │        │
│ │ Age: [32]  Income: [50K]│ │ Credit Score: [720]     │        │
│ │ Score: [720] Amount: [2M]│ │                         │        │ ← 2-column
│ │ Tenure: [120] Rate: [9.5]│ │ [Analyze Credit]       │        │   panel grid
│ │ Existing EMI: [0]       │ │                         │        │
│ │ [Check Eligibility]     │ │ Result panel below      │        │
│ │ Result panel below      │ │                         │        │
│ └─────────────────────────┘ └─────────────────────────┘        │
│                                                                 │
│ ┌─────────────────────────┐ ┌─────────────────────────┐        │
│ │ 🧮 EMI Calculator       │ │ 🤖 AI Financial Advisor │        │
│ │ Principal: [15L]        │ │ Income: [50000]         │        │
│ │ Rate: [9.5] Tenure: [120]│ │ Expenses: [30000]      │        │
│ │ [Calculate EMI]         │ │ Goal: [Home purchase]   │        │
│ │ Schedule table below    │ │ [Get AI Advice]         │        │
│ └─────────────────────────┘ └─────────────────────────┘        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Tablet Layout (768px – 1199px)

- Stats grid: 2 × 2 layout
- Dashboard panels: single column (stacked)
- Navbar: condensed with hamburger optional

### Mobile Layout (< 768px)

```
┌──────────────────────┐
│ ☰  Dashboard  [👤]  │
├──────────────────────┤
│ Welcome, Demo User  │
│ API ● Claude ●      │
├──────────────────────┤
│ Eligibility: —      │ ← Stats stacked
│ Credit: —           │   vertically
│ EMI: —              │
│ Income: —           │
├──────────────────────┤
│ 💰 Loan Eligibility │ ← All panels
│ [form fields]       │   full width
│ [Check]             │   stacked
├──────────────────────┤
│ 📊 Credit Analysis   │
│ [form] [Analyze]     │
├──────────────────────┤
│ 🧮 EMI Calculator    │
│ [form] [Calculate]   │
├──────────────────────┤
│ 🤖 AI Advisor        │
│ [form] [Get Advice]  │
└──────────────────────┘
```

---

## 5. Component Wireframes

### 5.1 Glass Card

```
┌─────────────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │ ← Semi-transparent background
│ ░  Content Area               ░ │   backdrop-filter: blur
│ ░  border: 1px solid rgba()   ░ │   border-radius: 16px
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │   box-shadow: subtle glow
└─────────────────────────────────┘
```

### 5.2 Navbar

```
┌─────────────────────────────────────────────────────────────────┐
│ [SVG Logo] FinWise AI     Link1  Link2  Link3     [CTA Button] │
└─────────────────────────────────────────────────────────────────┘
```

- Sticky top position
- Glassmorphism background
- Active link indicator
- Responsive: hamburger menu on mobile

### 5.3 Toast Notification

```
                    ┌────────────────────────┐
                    │ ✓ Success message here │ ← Top-right corner
                    │                    [×] │
                    └────────────────────────┘
```

Types: success (green), error (red), info (blue), warning (amber)

### 5.4 Page Loader

```
┌─────────────────────────────────┐
│                                 │
│         [Logo SVG]              │
│      Loading FinWise AI…        │ ← Centered overlay
│         [spinner]               │   Fade out on ready
│                                 │
└─────────────────────────────────┘
```

### 5.5 Loan Eligibility Result

```
┌─────────────────────────────────┐
│ ✅ Eligible — Approved          │
│ Eligibility Score: 100/100      │
│ Risk Level: Low                 │
│ Monthly EMI: ₹25,845            │
│ EMI Ratio: 51.7%                │
│ ─────────────────────────────── │
│ Reasons:                        │
│ • All eligibility criteria met  │
└─────────────────────────────────┘
```

### 5.6 Credit Analysis Result

```
┌─────────────────────────────────┐
│ Credit Score: 720               │
│ Rating: Good                    │
│ ████████████░░░░ 70%            │ ← Risk meter bar
│ ─────────────────────────────── │
│ Suggestions:                    │
│ • Pay all bills on time         │
│ • Keep utilization below 30%    │
│ • Maintain low balances         │
└─────────────────────────────────┘
```

### 5.7 EMI Result with Schedule

```
┌─────────────────────────────────┐
│ Monthly EMI: ₹19,500            │
│ Total Payment: ₹23,40,000       │
│ Total Interest: ₹8,40,000       │
│ ─────────────────────────────── │
│ Month | EMI  | Principal | Int │
│   1   | 19.5K|  7,625   |11.8K │
│   2   | 19.5K|  7,685   |11.8K │
│  ...  | ...  |  ...     | ...  │
└─────────────────────────────────┘
```

### 5.8 AI Advice Tips

```
┌─────────────────────────────────┐
│ 🤖 AI Tips (source: claude)     │
│ ─────────────────────────────── │
│ 🔴 HIGH: Build Emergency Fund   │
│    Save ₹20,000/month target... │
│ ─────────────────────────────── │
│ 🟡 MEDIUM: Automate Savings     │
│    Set up auto-transfer on...   │
│ ─────────────────────────────── │
│ 🟢 LOW: Goal: Home purchase     │
│    Create dedicated fund and... │
└─────────────────────────────────┘
```

---

## 6. Responsive Breakpoints

| Breakpoint | CSS Variable | Layout Changes |
|------------|--------------|----------------|
| ≥ 1200px | `--bp-xl` | Full grid, 2-column dashboard |
| 768–1199px | `--bp-md` | 2-column stats, single-column panels |
| 480–767px | `--bp-sm` | Single column, compact forms |
| < 480px | `--bp-xs` | Full-width cards, stacked hero |

---

## 7. Interaction Patterns

| Interaction | Behavior |
|-------------|----------|
| Form submit | Validate → API call → Show loader → Display result |
| Button hover | Scale 1.02, glow shadow increase |
| Card hover | Subtle lift (translateY -2px) |
| Page transition | Fade-in animation (animations.css) |
| Error state | Red border on input + inline error message |
| Success state | Green toast notification top-right |
| Loading state | Global loader overlay during API calls |

---

## 8. Accessibility Considerations

| Feature | Implementation |
|---------|----------------|
| Form labels | Associated `<label>` elements with inputs |
| ARIA | `aria-hidden` on decorative loader |
| Color contrast | WCAG AA compliant text on dark backgrounds |
| Keyboard nav | Tab order through form fields and buttons |
| Focus states | Visible outline on interactive elements |
| Screen readers | Semantic HTML (`<main>`, `<section>`, `<article>`) |

---

## Related Documents

- [Architecture](../Architecture%20Diagram/ARCHITECTURE.md)
- [Responsive Test Plan](../../07_EPIC_5_Testing_Deployment/Responsive%20Testing/RESPONSIVE_TEST_PLAN.md)
- [Glassmorphism CSS](../../04_EPIC_2_Frontend_UI_Development/Glassmorphism%20Design/glassmorphism.css)
