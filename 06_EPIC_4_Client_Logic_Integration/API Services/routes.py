"""
FinWise AI — REST API Routes
Authentication, loan eligibility, credit analysis, EMI, AI advisor, and Sheets storage.
"""
import json
import uuid

import requests
from flask import Blueprint, jsonify, request, session

from config import (
    CLAUDE_API_KEY,
    CLAUDE_API_URL,
    CLAUDE_MODEL,
    CREDIT_REPORTS_FILE,
    GOOGLE_SHEETS_WEBHOOK_URL,
    LOAN_RECORDS_FILE,
    USERS_FILE,
)
from utils import (
    api_response,
    build_amortization_schedule,
    calculate_emi,
    check_loan_eligibility,
    get_credit_rating,
    get_credit_suggestions,
    hash_password,
    load_json,
    save_json,
    utc_now_iso,
    validate_email,
    validate_phone,
    verify_password,
)

api = Blueprint("api", __name__, url_prefix="/api")


def respond(success, data=None, message="", status=200):
    """Build Flask JSON response from standard envelope."""
    body, code = api_response(success, data, message, status)
    return jsonify(body), code


# ─── Authentication ───────────────────────────────────────────────────────────

@api.route("/auth/register", methods=["POST"])
def register():
    """Register a new user account."""
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""

    if not name or len(name) < 2:
        return respond(False, message="Name must be at least 2 characters", status=400)
    if not validate_email(email):
        return respond(False, message="Invalid email address", status=400)
    if not validate_phone(phone):
        return respond(False, message="Invalid phone number (10 digits required)", status=400)
    if len(password) < 6:
        return respond(False, message="Password must be at least 6 characters", status=400)

    users = load_json(USERS_FILE)
    if any(u["email"] == email for u in users):
        return respond(False, message="Email already registered", status=409)

    user = {
        "id": str(uuid.uuid4()),
        "name": name,
        "email": email,
        "phone": phone,
        "password": hash_password(password),
        "created_at": utc_now_iso(),
    }
    users.append(user)
    save_json(USERS_FILE, users)

    session["user_id"] = user["id"]
    safe_user = {k: v for k, v in user.items() if k != "password"}
    return respond(True, data=safe_user, message="Registration successful")


@api.route("/auth/login", methods=["POST"])
def login():
    """Authenticate user and create session."""
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    users = load_json(USERS_FILE)
    user = next((u for u in users if u["email"] == email), None)

    if not user or not verify_password(password, user["password"]):
        return respond(False, message="Invalid email or password", status=401)

    session["user_id"] = user["id"]
    safe_user = {k: v for k, v in user.items() if k != "password"}
    return respond(True, data=safe_user, message="Login successful")


@api.route("/auth/logout", methods=["POST"])
def logout():
    """Clear user session."""
    session.clear()
    return respond(True, message="Logged out successfully")


@api.route("/auth/me", methods=["GET"])
def me():
    """Return current authenticated user."""
    user_id = session.get("user_id")
    if not user_id:
        return respond(False, message="Not authenticated", status=401)
    users = load_json(USERS_FILE)
    user = next((u for u in users if u["id"] == user_id), None)
    if not user:
        return respond(False, message="User not found", status=404)
    safe_user = {k: v for k, v in user.items() if k != "password"}
    return respond(True, data=safe_user)


# ─── Loan Eligibility ─────────────────────────────────────────────────────────

@api.route("/loan/eligibility", methods=["POST"])
def loan_eligibility():
    """Check loan eligibility against business rules."""
    data = request.get_json(silent=True) or {}
    try:
        income = float(data.get("income", 0))
        credit_score = int(data.get("credit_score", 0))
        age = int(data.get("age", 0))
        loan_amount = float(data.get("loan_amount", 0))
        tenure_months = int(data.get("tenure_months", 0))
        interest_rate = float(data.get("interest_rate", 10))
        existing_emi = float(data.get("existing_emi", 0))
    except (TypeError, ValueError):
        return respond(False, message="Invalid input values", status=400)

    if loan_amount <= 0 or tenure_months <= 0:
        return respond(False, message="Loan amount and tenure must be positive", status=400)

    result = check_loan_eligibility(
        income, credit_score, age, loan_amount, tenure_months, interest_rate, existing_emi
    )
    result["timestamp"] = utc_now_iso()
    result["input"] = data

    records = load_json(LOAN_RECORDS_FILE)
    records.append({"id": str(uuid.uuid4()), **result})
    save_json(LOAN_RECORDS_FILE, records[-100:])  # Keep last 100 records

    return respond(True, data=result, message="Eligibility check complete")


# ─── Credit Score ─────────────────────────────────────────────────────────────

@api.route("/credit/analyze", methods=["POST"])
def credit_analyze():
    """Analyze credit score and return rating with suggestions."""
    data = request.get_json(silent=True) or {}
    try:
        score = int(data.get("credit_score", 0))
    except (TypeError, ValueError):
        return respond(False, message="Invalid credit score", status=400)

    if score < 300 or score > 900:
        return respond(False, message="Credit score must be 300–900", status=400)

    rating = get_credit_rating(score)
    suggestions = get_credit_suggestions(score)
    meter_percent = round((score - 300) / 600 * 100, 1)

    result = {
        "credit_score": score,
        "rating": rating,
        "risk_meter": meter_percent,
        "suggestions": suggestions,
        "timestamp": utc_now_iso(),
    }

    reports = load_json(CREDIT_REPORTS_FILE)
    reports.append({"id": str(uuid.uuid4()), **result})
    save_json(CREDIT_REPORTS_FILE, reports[-100:])

    return respond(True, data=result, message="Credit analysis complete")


# ─── EMI Calculator ───────────────────────────────────────────────────────────

@api.route("/emi/calculate", methods=["POST"])
def emi_calculate():
    """Calculate EMI, interest, and amortization schedule."""
    data = request.get_json(silent=True) or {}
    try:
        principal = float(data.get("principal", 0))
        annual_rate = float(data.get("interest_rate", 0))
        tenure_months = int(data.get("tenure_months", 0))
    except (TypeError, ValueError):
        return respond(False, message="Invalid input values", status=400)

    if principal <= 0 or tenure_months <= 0 or annual_rate < 0:
        return respond(False, message="Invalid loan parameters", status=400)

    emi_result = calculate_emi(principal, annual_rate, tenure_months)
    schedule = build_amortization_schedule(principal, annual_rate, tenure_months)

    result = {
        **emi_result,
        "principal": principal,
        "interest_rate": annual_rate,
        "tenure_months": tenure_months,
        "schedule": schedule[:12] if len(schedule) > 12 else schedule,
        "full_schedule_available": len(schedule) > 12,
        "total_months": len(schedule),
        "timestamp": utc_now_iso(),
    }
    return respond(True, data=result, message="EMI calculated successfully")


# ─── Claude AI Financial Advisor ────────────────────────────────────────────────

@api.route("/ai/advice", methods=["POST"])
def ai_advice():
    """Get personalized financial advice via Claude AI or local fallback."""
    data = request.get_json(silent=True) or {}
    income = data.get("income", 0)
    expenses = data.get("expenses", 0)
    goal = data.get("goal", "general savings")
    credit_score = data.get("credit_score", 700)

    prompt = (
        f"You are a financial advisor. User profile:\n"
        f"- Monthly Income: ₹{income}\n"
        f"- Monthly Expenses: ₹{expenses}\n"
        f"- Credit Score: {credit_score}\n"
        f"- Financial Goal: {goal}\n\n"
        f"Provide exactly 5 actionable financial tips in JSON array format "
        f'with fields: "title", "description", "priority" (high/medium/low). '
        f"Return ONLY valid JSON array, no markdown."
    )

    tips = _get_local_ai_tips(income, expenses, credit_score, goal)
    source = "local"

    if CLAUDE_API_KEY:
        try:
            response = requests.post(
                CLAUDE_API_URL,
                headers={
                    "Content-Type": "application/json",
                    "x-api-key": CLAUDE_API_KEY,
                    "anthropic-version": "2023-06-01",
                },
                json={
                    "model": CLAUDE_MODEL,
                    "max_tokens": 1024,
                    "messages": [{"role": "user", "content": prompt}],
                },
                timeout=30,
            )
            if response.status_code == 200:
                content = response.json()["content"][0]["text"]
                parsed = json.loads(content.strip())
                if isinstance(parsed, list):
                    tips = parsed
                    source = "claude"
        except Exception:
            pass  # Fall back to local tips

    return respond(
        True,
        data={"tips": tips, "source": source, "timestamp": utc_now_iso()},
        message="Financial advice generated",
    )


def _get_local_ai_tips(income, expenses, credit_score, goal):
    """Rule-based fallback when Claude API is unavailable."""
    savings = max(0, float(income) - float(expenses))
    tips = []
    if savings < income * 0.1:
        tips.append({
            "title": "Reduce Discretionary Spending",
            "description": "Aim to save at least 10% of income. Review subscriptions and dining expenses.",
            "priority": "high",
        })
    else:
        tips.append({
            "title": "Build Emergency Fund",
            "description": f"You can save ₹{savings:,.0f}/month. Target 6 months of expenses in a liquid fund.",
            "priority": "high",
        })
    if credit_score < 650:
        tips.append({
            "title": "Improve Credit Score",
            "description": "Pay bills on time and reduce credit utilization below 30% to reach 650+.",
            "priority": "high",
        })
    tips.append({
        "title": "Automate Savings",
        "description": "Set up auto-transfer to a separate savings account on payday.",
        "priority": "medium",
    })
    tips.append({
        "title": "Diversify Investments",
        "description": "Consider SIP in index funds for long-term wealth building.",
        "priority": "medium",
    })
    tips.append({
        "title": f"Goal: {goal}",
        "description": "Create a dedicated fund and track progress monthly with a budgeting app.",
        "priority": "low",
    })
    return tips


# ─── Google Sheets Integration ────────────────────────────────────────────────

@api.route("/sheets/store", methods=["POST"])
def sheets_store():
    """Store assessment record to Google Sheets via Apps Script webhook."""
    data = request.get_json(silent=True) or {}
    record = {
        "timestamp": utc_now_iso(),
        "type": data.get("type", "general"),
        "name": data.get("name", ""),
        "income": data.get("income", ""),
        "amount": data.get("amount", ""),
        "score": data.get("score", ""),
        "result": json.dumps(data.get("result", {})),
    }

    if not GOOGLE_SHEETS_WEBHOOK_URL:
        # Store locally when webhook not configured
        local_path = LOAN_RECORDS_FILE.parent / "sheet_exports.json"
        exports = load_json(local_path)
        exports.append(record)
        save_json(local_path, exports[-200:])
        return respond(
            True,
            data={"stored": "local", "record": record},
            message="Record saved locally (Google Sheets webhook not configured)",
        )

    try:
        resp = requests.post(GOOGLE_SHEETS_WEBHOOK_URL, json=record, timeout=15)
        if resp.status_code == 200:
            return respond(True, data=record, message="Record stored in Google Sheets")
        return respond(False, message=f"Sheets API error: {resp.status_code}", status=502)
    except requests.RequestException as e:
        return respond(False, message=str(e), status=502)


@api.route("/sheets/read", methods=["GET"])
def sheets_read():
    """Read stored records from local export cache."""
    local_path = LOAN_RECORDS_FILE.parent / "sheet_exports.json"
    exports = load_json(local_path)
    loans = load_json(LOAN_RECORDS_FILE)
    credits = load_json(CREDIT_REPORTS_FILE)
    return respond(True, data={
        "exports": exports[-20:],
        "loan_records": loans[-20:],
        "credit_reports": credits[-20:],
    })


# ─── Health Check ─────────────────────────────────────────────────────────────

@api.route("/health", methods=["GET"])
def health():
    """API health check endpoint."""
    return respond(True, data={
        "status": "healthy",
        "service": "FinWise AI API",
        "claude_configured": bool(CLAUDE_API_KEY),
        "sheets_configured": bool(GOOGLE_SHEETS_WEBHOOK_URL),
    })
