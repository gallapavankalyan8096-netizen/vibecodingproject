# FinWise AI — Responsive Testing Plan

Comprehensive test plan for verifying FinWise AI UI responsiveness across devices, browsers, and viewport sizes.

---

## Test Objectives

1. Verify all pages render correctly across target viewport widths
2. Confirm touch-friendly interactions on mobile devices
3. Validate glassmorphism effects degrade gracefully
4. Ensure forms are usable on all screen sizes
5. Confirm dashboard panels stack appropriately on smaller screens
6. Verify navigation works on mobile (hamburger/collapsed menu)

---

## Test Environment

### Server Setup

```bash
cd "06_EPIC_4_Client_Logic_Integration/API Services"
python app.py
```

Access via: `http://127.0.0.1:5000/pages/index.html`

### Demo Credentials

| Field | Value |
|-------|-------|
| Email | `demo@finwise.ai` |
| Password | `demo123` |

---

## Target Viewports

| ID | Device Category | Width | Height | Priority |
|----|----------------|-------|--------|----------|
| V1 | Mobile (small) | 320px | 568px | High |
| V2 | Mobile (standard) | 375px | 812px | High |
| V3 | Mobile (large) | 414px | 896px | High |
| V4 | Tablet (portrait) | 768px | 1024px | High |
| V5 | Tablet (landscape) | 1024px | 768px | Medium |
| V6 | Laptop | 1366px | 768px | High |
| V7 | Desktop | 1920px | 1080px | High |
| V8 | Ultra-wide | 2560px | 1440px | Low |

### CSS Breakpoints (from responsive.css)

| Breakpoint | Behavior |
|------------|----------|
| < 480px | Single column, full-width cards |
| 480px – 767px | Compact forms, stacked layout |
| 768px – 1199px | 2-column stats, single-column panels |
| ≥ 1200px | Full grid, 2-column dashboard panels |

---

## Browser Matrix

| Browser | Versions | Platform | Priority |
|---------|----------|----------|----------|
| Google Chrome | Latest, Latest-1 | Windows, macOS, Android | High |
| Mozilla Firefox | Latest | Windows, macOS | High |
| Microsoft Edge | Latest | Windows | High |
| Safari | Latest | macOS, iOS | High |
| Samsung Internet | Latest | Android | Medium |

---

## Test Cases

### TC-01: Landing Page (index.html)

| # | Test Step | Expected Result | V1 | V4 | V7 |
|---|-----------|-----------------|----|----|-----|
| 1.1 | Navigate to `/pages/index.html` | Page loads without horizontal scroll | ☐ | ☐ | ☐ |
| 1.2 | Verify hero section | Title readable, CTA buttons visible | ☐ | ☐ | ☐ |
| 1.3 | Verify feature grid | 4 cards visible (1-col mobile, 4-col desktop) | ☐ | ☐ | ☐ |
| 1.4 | Verify navbar | Logo visible, links accessible | ☐ | ☐ | ☐ |
| 1.5 | Verify footer | Copyright text visible, not overlapping content | ☐ | ☐ | ☐ |
| 1.6 | Verify glass cards | Frosted glass effect visible (or solid fallback) | ☐ | ☐ | ☐ |
| 1.7 | Click "Get Started" | Navigates to register page | ☐ | ☐ | ☐ |
| 1.8 | Click "Sign In" | Navigates to login page | ☐ | ☐ | ☐ |
| 1.9 | Verify hero stats pills | Stack vertically on mobile, inline on desktop | ☐ | ☐ | ☐ |
| 1.10 | Verify page loader | Boot loader appears then fades out | ☐ | ☐ | ☐ |

---

### TC-02: Login Page (login.html)

| # | Test Step | Expected Result | V1 | V4 | V7 |
|---|-----------|-----------------|----|----|-----|
| 2.1 | Navigate to `/pages/login.html` | Centered form card visible | ☐ | ☐ | ☐ |
| 2.2 | Verify form fields | Email and password inputs full width on mobile | ☐ | ☐ | ☐ |
| 2.3 | Submit empty form | Validation error displayed | ☐ | ☐ | ☐ |
| 2.4 | Login with demo credentials | Success toast, redirect to dashboard | ☐ | ☐ | ☐ |
| 2.5 | Login with invalid credentials | Error toast displayed | ☐ | ☐ | ☐ |
| 2.6 | Verify register link | Navigates to register page | ☐ | ☐ | ☐ |
| 2.7 | Verify touch targets | Buttons min 44px tap target on mobile | ☐ | ☐ | ☐ |

---

### TC-03: Register Page (register.html)

| # | Test Step | Expected Result | V1 | V4 | V7 |
|---|-----------|-----------------|----|----|-----|
| 3.1 | Navigate to `/pages/register.html` | Registration form visible | ☐ | ☐ | ☐ |
| 3.2 | Verify all fields | Name, email, phone, password visible | ☐ | ☐ | ☐ |
| 3.3 | Submit with invalid phone | Validation error for phone format | ☐ | ☐ | ☐ |
| 3.4 | Submit with short password | Error: min 6 characters | ☐ | ☐ | ☐ |
| 3.5 | Register new user | Success, redirect to dashboard | ☐ | ☐ | ☐ |
| 3.6 | Register duplicate email | Error: email already registered | ☐ | ☐ | ☐ |
| 3.7 | Form scrollable on mobile | All fields accessible without zoom | ☐ | ☐ | ☐ |

---

### TC-04: Dashboard Page (dashboard.html)

| # | Test Step | Expected Result | V1 | V4 | V7 |
|---|-----------|-----------------|----|----|-----|
| 4.1 | Access without login | Redirect to login page | ☐ | ☐ | ☐ |
| 4.2 | Login and access dashboard | User name and email displayed | ☐ | ☐ | ☐ |
| 4.3 | Verify status badges | API, Claude, Sheets badges visible | ☐ | ☐ | ☐ |
| 4.4 | Verify stats grid | 4 stat cards (1-col mobile, 4-col desktop) | ☐ | ☐ | ☐ |
| 4.5 | Verify panel layout | 2-column desktop, single-column mobile/tablet | ☐ | ☐ | ☐ |
| 4.6 | Loan eligibility form | All inputs accessible, submit works | ☐ | ☐ | ☐ |
| 4.7 | Credit analysis form | Score input and analyze button work | ☐ | ☐ | ☐ |
| 4.8 | EMI calculator form | Principal, rate, tenure inputs work | ☐ | ☐ | ☐ |
| 4.9 | AI advisor form | Income, expenses, goal inputs work | ☐ | ☐ | ☐ |
| 4.10 | Verify result panels | Results display below forms without overflow | ☐ | ☐ | ☐ |
| 4.11 | Verify amortization table | Table scrolls horizontally on narrow screens | ☐ | ☐ | ☐ |
| 4.12 | Logout | Session cleared, redirect to login | ☐ | ☐ | ☐ |

---

### TC-05: Financial Tool Results

| # | Test Step | Expected Result | V1 | V4 | V7 |
|---|-----------|-----------------|----|----|-----|
| 5.1 | Run loan eligibility (eligible) | Green result card, score displayed | ☐ | ☐ | ☐ |
| 5.2 | Run loan eligibility (rejected) | Red result card, reasons listed | ☐ | ☐ | ☐ |
| 5.3 | Run credit analysis (720) | Rating "Good", meter bar visible | ☐ | ☐ | ☐ |
| 5.4 | Run EMI calculation | EMI amount, schedule table displayed | ☐ | ☐ | ☐ |
| 5.5 | Get AI advice | 5 tip cards with priority badges | ☐ | ☐ | ☐ |
| 5.6 | Verify stat card updates | Stats reflect latest assessment values | ☐ | ☐ | ☐ |
| 5.7 | Verify currency formatting | ₹ symbol with Indian number format | ☐ | ☐ | ☐ |

---

### TC-06: UI Components

| # | Test Step | Expected Result | V1 | V4 | V7 |
|---|-----------|-----------------|----|----|-----|
| 6.1 | Toast notifications | Appear top-right (desktop) or top-center (mobile) | ☐ | ☐ | ☐ |
| 6.2 | Page loader | Centered overlay during page load | ☐ | ☐ | ☐ |
| 6.3 | API loading state | Loader shown during API calls | ☐ | ☐ | ☐ |
| 6.4 | Navbar active state | Current page link highlighted | ☐ | ☐ | ☐ |
| 6.5 | Button hover effects | Scale/glow on hover (desktop only) | — | ☐ | ☐ |
| 6.6 | Card hover effects | Subtle lift on hover (desktop only) | — | ☐ | ☐ |
| 6.7 | Form error states | Red border on invalid inputs | ☐ | ☐ | ☐ |
| 6.8 | Glass card readability | Text readable over blurred background | ☐ | ☐ | ☐ |

---

### TC-07: Orientation & Zoom

| # | Test Step | Expected Result | V1 | V4 |
|---|-----------|-----------------|----|----|
| 7.1 | Portrait orientation | Layout correct, no overflow | ☐ | ☐ |
| 7.2 | Landscape orientation | Layout adapts, forms usable | ☐ | ☐ |
| 7.3 | Pinch zoom 150% | Content remains usable | ☐ | ☐ |
| 7.4 | Pinch zoom 200% | No content clipping | ☐ | ☐ |
| 7.5 | Rotate during form fill | Form data preserved | ☐ | ☐ |

---

### TC-08: Performance

| # | Test Step | Expected Result | V1 | V7 |
|---|-----------|-----------------|----|----|
| 8.1 | Landing page load | First contentful paint < 3 seconds | ☐ | ☐ |
| 8.2 | Dashboard load after login | Interactive < 3 seconds | ☐ | ☐ |
| 8.3 | API response display | Results appear < 2 seconds | ☐ | ☐ |
| 8.4 | Smooth scrolling | No jank on panel scroll | ☐ | ☐ |
| 8.5 | Animation performance | Fade/slide animations smooth | ☐ | ☐ |

---

## Testing Tools

### Chrome DevTools Device Mode

1. Open Chrome DevTools (F12)
2. Click **Toggle Device Toolbar** (Ctrl+Shift+M)
3. Select device preset or enter custom dimensions
4. Test each viewport from the matrix above

### Firefox Responsive Design Mode

1. Open Firefox DevTools (F12)
2. Click **Responsive Design Mode** (Ctrl+Shift+M)
3. Select viewport size and test

### Recommended Device Presets

| Preset | Dimensions | Represents |
|--------|------------|------------|
| iPhone SE | 375 × 667 | Small mobile |
| iPhone 14 Pro | 393 × 852 | Standard mobile |
| iPad | 768 × 1024 | Tablet portrait |
| iPad Pro | 1024 × 1366 | Tablet landscape |
| Laptop | 1366 × 768 | Standard laptop |
| Full HD | 1920 × 1080 | Desktop monitor |

---

## Glassmorphism Compatibility

| Browser | `backdrop-filter` Support | Fallback |
|---------|--------------------------|----------|
| Chrome 76+ | Yes | — |
| Firefox 103+ | Yes | — |
| Safari 9+ | Yes | — |
| Edge 79+ | Yes | — |
| Older browsers | No | Solid semi-transparent background |

**Test:** Verify glass cards are readable even if blur effect is not supported.

---

## Accessibility Checks

| Check | Method | Pass Criteria |
|-------|--------|---------------|
| Color contrast | DevTools Lighthouse | WCAG AA (4.5:1 text) |
| Touch targets | Manual measurement | ≥ 44 × 44px on mobile |
| Keyboard navigation | Tab through forms | All fields and buttons reachable |
| Screen reader | VoiceOver / NVDA | Form labels announced |
| Focus indicators | Tab through page | Visible focus ring on all interactive elements |

---

## Defect Reporting Template

```markdown
## Bug Report

**ID:** RESP-XXX
**Page:** dashboard.html
**Viewport:** 375px (iPhone)
**Browser:** Chrome 120

### Description
[What went wrong]

### Steps to Reproduce
1. ...
2. ...

### Expected
[What should happen]

### Actual
[What happened]

### Screenshot
[Attach screenshot]

### Severity
- [ ] Critical (blocks usage)
- [ ] Major (workaround exists)
- [ ] Minor (cosmetic)
```

---

## Test Execution Summary

| Date | Tester | Viewports Tested | Browsers | Pass | Fail | Notes |
|------|--------|------------------|----------|------|------|-------|
| | | | | | | |
| | | | | | | |

---

## Sign-Off Criteria

Responsive testing is complete when:

- [ ] All TC-01 through TC-06 test cases pass on V1, V4, and V7
- [ ] No critical or major defects remain open
- [ ] Dashboard usable on 320px minimum width
- [ ] All forms submittable on touch devices
- [ ] Glassmorphism readable on all target browsers
- [ ] Demo login flow works on mobile and desktop

---

## Related Documents

- [Wireframes](../../02_Project_Workflow/Wireframes/WIREFRAMES.md)
- [Functional Tests](../Functional%20Testing/test_api.py)
- [Main README](../../01_Pre-requisites/README.md)
