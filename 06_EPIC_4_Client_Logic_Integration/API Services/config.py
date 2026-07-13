"""
FinWise AI — Application Configuration
Centralizes paths, environment variables, and business rule constants.
"""
import os
from pathlib import Path

# Base directories
BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent.parent
DATA_DIR = BASE_DIR / "data"
FRONTEND_DIR = PROJECT_ROOT / "04_EPIC_2_Frontend_UI_Development" / "Responsive Frontend Development"
EPIC3_DIR = PROJECT_ROOT / "05_EPIC_3_Core_Financial_Feature_Development"

# Flask settings
SECRET_KEY = os.getenv("SECRET_KEY", "finwise-ai-dev-secret-change-in-production")
DEBUG = os.getenv("FLASK_DEBUG", "true").lower() == "true"
HOST = os.getenv("FLASK_HOST", "0.0.0.0")
PORT = int(os.getenv("FLASK_PORT", "5000"))

# API keys (never hardcode in production)
CLAUDE_API_KEY = os.getenv("CLAUDE_API_KEY", "")
CLAUDE_MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-20250514")
CLAUDE_API_URL = "https://api.anthropic.com/v1/messages"

# Google Sheets via Apps Script webhook
GOOGLE_SHEETS_WEBHOOK_URL = os.getenv("GOOGLE_SHEETS_WEBHOOK_URL", "")

# CORS
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*")

# Business rules — Loan Eligibility
MIN_INCOME = 25000
MIN_CREDIT_SCORE = 650
MAX_EMI_RATIO = 0.50
MIN_AGE = 21
MAX_AGE = 60

# Credit score bands
CREDIT_BANDS = {
    "poor": (300, 579),
    "fair": (580, 669),
    "good": (670, 739),
    "very_good": (740, 799),
    "excellent": (800, 900),
}

# Data files
USERS_FILE = DATA_DIR / "users.json"
LOAN_RECORDS_FILE = DATA_DIR / "loan_records.json"
CREDIT_REPORTS_FILE = DATA_DIR / "credit_reports.json"
