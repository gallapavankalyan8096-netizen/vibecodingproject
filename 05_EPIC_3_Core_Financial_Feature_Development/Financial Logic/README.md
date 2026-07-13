# FinWise AI — Financial Logic Module Documentation

## Overview

Core business logic for loan eligibility, credit scoring, EMI calculation, and validation rules.

## Files

| File | Purpose |
|------|---------|
| `financial-engine.js` | Client-side calculation engine (`window.FinancialEngine`) |
| `validation-rules.js` | Input validation constants and helpers (`window.ValidationRules`) |
| `sample-data.json` | Dummy test data with expected outputs |

## Business Rules

### Loan Eligibility
- Income ≥ ₹25,000
- Credit Score ≥ 650
- EMI-to-Income Ratio < 50%
- Age 21–60

### Credit Score Bands
| Range | Rating |
|-------|--------|
| 300–579 | Poor |
| 580–669 | Fair |
| 670–739 | Good |
| 740–799 | Very Good |
| 800–900 | Excellent |

### EMI Formula
```
EMI = P × r × (1+r)^n / ((1+r)^n - 1)
```
Where P = principal, r = monthly rate, n = tenure in months.

## Python Mirror

Backend logic in `06_EPIC_4/.../API Services/utils.py` mirrors these rules exactly.
