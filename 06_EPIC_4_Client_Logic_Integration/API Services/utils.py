"""
FinWise AI — Utility Functions
Password hashing, JSON I/O, validation helpers, and response formatters.
"""
import hashlib
import json
import re
import secrets
from datetime import datetime, timezone
from typing import Any

from config import (
    CREDIT_BANDS,
    MAX_AGE,
    MAX_EMI_RATIO,
    MIN_AGE,
    MIN_CREDIT_SCORE,
    MIN_INCOME,
)


def hash_password(password: str) -> str:
    """SHA-256 hash with random salt for demo auth."""
    salt = secrets.token_hex(16)
    digest = hashlib.sha256(f"{salt}{password}".encode()).hexdigest()
    return f"{salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    """Verify password against salted hash (supports plaintext demo fallback)."""
    if "$" not in stored:
        return password == stored
    try:
        salt, digest = stored.split("$", 1)
        return hashlib.sha256(f"{salt}{password}".encode()).hexdigest() == digest
    except ValueError:
        return False


def load_json(path) -> Any:
    """Load JSON file; return empty list/dict on missing file."""
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def save_json(path, data: Any) -> None:
    """Persist data to JSON file."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def utc_now_iso() -> str:
    """Return current UTC timestamp in ISO format."""
    return datetime.now(timezone.utc).isoformat()


def api_response(success: bool, data=None, message: str = "", status: int = 200):
    """Standard API response envelope."""
    body = {"success": success, "message": message, "data": data, "timestamp": utc_now_iso()}
    return body, status


def validate_email(email: str) -> bool:
    """Validate email format."""
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    return bool(re.match(pattern, email or ""))


def validate_phone(phone: str) -> bool:
    """Validate Indian 10-digit phone number."""
    cleaned = re.sub(r"\D", "", phone or "")
    return bool(re.match(r"^[6-9]\d{9}$", cleaned))


def validate_age(age: int) -> tuple[bool, str]:
    """Validate age is within 21–60."""
    if age < MIN_AGE:
        return False, f"Minimum age is {MIN_AGE} years"
    if age > MAX_AGE:
        return False, f"Maximum age is {MAX_AGE} years"
    return True, ""


def validate_income(income: float) -> tuple[bool, str]:
    """Validate minimum income requirement."""
    if income < MIN_INCOME:
        return False, f"Minimum income required is ₹{MIN_INCOME:,}"
    return True, ""


def validate_credit_score(score: int) -> tuple[bool, str]:
    """Validate credit score range 300–900."""
    if score < 300 or score > 900:
        return False, "Credit score must be between 300 and 900"
    return True, ""


def get_credit_rating(score: int) -> dict:
    """Classify credit score into rating band."""
    for label, (low, high) in CREDIT_BANDS.items():
        if low <= score <= high:
            display = label.replace("_", " ").title()
            risk = "high" if label in ("poor", "fair") else "medium" if label == "good" else "low"
            return {
                "rating": display,
                "band": label,
                "risk_level": risk,
                "min": low,
                "max": high,
            }
    return {"rating": "Unknown", "band": "unknown", "risk_level": "high", "min": 0, "max": 0}


def calculate_emi(principal: float, annual_rate: float, tenure_months: int) -> dict:
    """Calculate EMI using standard reducing balance formula."""
    if tenure_months <= 0 or principal <= 0:
        return {"emi": 0, "total_payment": 0, "total_interest": 0}
    monthly_rate = annual_rate / 12 / 100
    if monthly_rate == 0:
        emi = principal / tenure_months
    else:
        emi = principal * monthly_rate * (1 + monthly_rate) ** tenure_months
        emi /= (1 + monthly_rate) ** tenure_months - 1
    total_payment = emi * tenure_months
    total_interest = total_payment - principal
    return {
        "emi": round(emi, 2),
        "total_payment": round(total_payment, 2),
        "total_interest": round(total_interest, 2),
    }


def build_amortization_schedule(principal: float, annual_rate: float, tenure_months: int) -> list:
    """Generate month-by-month amortization schedule."""
    result = calculate_emi(principal, annual_rate, tenure_months)
    emi = result["emi"]
    monthly_rate = annual_rate / 12 / 100
    balance = principal
    schedule = []
    for month in range(1, tenure_months + 1):
        interest = balance * monthly_rate
        principal_paid = emi - interest
        balance = max(0, balance - principal_paid)
        schedule.append({
            "month": month,
            "emi": round(emi, 2),
            "principal": round(principal_paid, 2),
            "interest": round(interest, 2),
            "balance": round(balance, 2),
        })
    return schedule


def check_loan_eligibility(
    income: float,
    credit_score: int,
    age: int,
    loan_amount: float,
    tenure_months: int,
    interest_rate: float,
    existing_emi: float = 0,
) -> dict:
    """
    Evaluate loan eligibility against business rules.
    Rules: Income ≥ ₹25,000 | Credit ≥ 650 | EMI ratio < 50% | Age 21–60
    """
    reasons = []
    passed = True

    ok, msg = validate_age(age)
    if not ok:
        passed = False
        reasons.append(msg)

    ok, msg = validate_income(income)
    if not ok:
        passed = False
        reasons.append(msg)

    ok, msg = validate_credit_score(credit_score)
    if not ok:
        passed = False
        reasons.append(msg)
    elif credit_score < MIN_CREDIT_SCORE:
        passed = False
        reasons.append(f"Credit score must be at least {MIN_CREDIT_SCORE}")

    emi_data = calculate_emi(loan_amount, interest_rate, tenure_months)
    new_emi = emi_data["emi"]
    total_emi = new_emi + existing_emi
    emi_ratio = total_emi / income if income > 0 else 1

    if emi_ratio >= MAX_EMI_RATIO:
        passed = False
        reasons.append(f"EMI-to-income ratio {emi_ratio:.1%} exceeds {MAX_EMI_RATIO:.0%} limit")

    credit_info = get_credit_rating(credit_score)
    risk = "high"
    if passed and credit_score >= 750 and emi_ratio < 0.35:
        risk = "low"
    elif passed and credit_score >= 700:
        risk = "medium"

    score = 0
    if income >= MIN_INCOME:
        score += 25
    if credit_score >= MIN_CREDIT_SCORE:
        score += 25
    if emi_ratio < MAX_EMI_RATIO:
        score += 25
    if MIN_AGE <= age <= MAX_AGE:
        score += 25

    return {
        "eligible": passed,
        "eligibility_score": score,
        "risk_level": risk,
        "emi": new_emi,
        "emi_ratio": round(emi_ratio * 100, 2),
        "monthly_emi": new_emi,
        "total_interest": emi_data["total_interest"],
        "total_payment": emi_data["total_payment"],
        "credit_rating": credit_info["rating"],
        "reasons": reasons if reasons else ["All eligibility criteria met"],
        "recommendation": "Approved" if passed else "Not Approved",
    }


def get_credit_suggestions(score: int) -> list:
    """Return actionable suggestions based on credit rating."""
    rating = get_credit_rating(score)
    base = [
        "Pay all bills on time every month",
        "Keep credit utilization below 30%",
        "Avoid applying for multiple loans simultaneously",
    ]
    if rating["band"] in ("poor", "fair"):
        return base + [
            "Clear outstanding dues and overdue accounts",
            "Consider a secured credit card to rebuild history",
            "Review your credit report for errors and dispute inaccuracies",
        ]
    if rating["band"] == "good":
        return base + [
            "Maintain low balances on revolving credit",
            "Diversify credit mix with a long-term loan if needed",
        ]
    return base + [
        "Continue excellent payment history",
        "Negotiate better interest rates with lenders",
        "Explore premium financial products for high-score customers",
    ]
