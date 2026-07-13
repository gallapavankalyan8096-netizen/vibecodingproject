"""FinWise AI — API functional tests."""
import sys
from pathlib import Path

import pytest

# Add API Services to path
API_DIR = Path(__file__).resolve().parents[2] / "06_EPIC_4_Client_Logic_Integration" / "API Services"
sys.path.insert(0, str(API_DIR))

from app import app  # noqa: E402
from utils import calculate_emi, check_loan_eligibility, get_credit_rating  # noqa: E402


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as c:
        yield c


def test_health_endpoint(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["success"] is True
    assert data["data"]["status"] == "healthy"


def test_loan_eligibility_eligible(client):
    resp = client.post("/api/loan/eligibility", json={
        "income": 50000,
        "credit_score": 720,
        "age": 32,
        "loan_amount": 1500000,
        "tenure_months": 120,
        "interest_rate": 9.5,
        "existing_emi": 0,
    })
    assert resp.status_code == 200
    data = resp.get_json()["data"]
    assert data["eligible"] is True
    assert data["eligibility_score"] == 100


def test_loan_eligibility_rejected_low_income(client):
    resp = client.post("/api/loan/eligibility", json={
        "income": 20000,
        "credit_score": 720,
        "age": 32,
        "loan_amount": 500000,
        "tenure_months": 60,
        "interest_rate": 10,
    })
    data = resp.get_json()["data"]
    assert data["eligible"] is False


def test_credit_analyze(client):
    resp = client.post("/api/credit/analyze", json={"credit_score": 745})
    assert resp.status_code == 200
    data = resp.get_json()["data"]
    assert data["rating"]["rating"] == "Very Good"


def test_emi_calculate(client):
    resp = client.post("/api/emi/calculate", json={
        "principal": 1500000,
        "interest_rate": 9.5,
        "tenure_months": 120,
    })
    assert resp.status_code == 200
    data = resp.get_json()["data"]
    assert data["emi"] > 0
    assert len(data["schedule"]) > 0


def test_auth_login_demo_user(client):
    resp = client.post("/api/auth/login", json={
        "email": "demo@finwise.ai",
        "password": "demo123",
    })
    assert resp.status_code == 200
    assert resp.get_json()["data"]["email"] == "demo@finwise.ai"


def test_emi_formula():
    result = calculate_emi(1500000, 9.5, 120)
    assert 19000 < result["emi"] < 20000


def test_credit_rating_bands():
    assert get_credit_rating(550)["band"] == "poor"
    assert get_credit_rating(620)["band"] == "fair"
    assert get_credit_rating(800)["band"] == "excellent"


def test_eligibility_business_rules():
    result = check_loan_eligibility(50000, 720, 32, 1500000, 120, 9.5, 0)
    assert result["eligible"] is True

    result = check_loan_eligibility(50000, 600, 32, 1500000, 120, 9.5, 0)
    assert result["eligible"] is False
