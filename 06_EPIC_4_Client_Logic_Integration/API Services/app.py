"""
FinWise AI — Flask Application Entry Point
Serves REST API and static frontend files from EPIC 2 folder structure.
"""
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from flask import Flask, redirect, send_from_directory
from flask_cors import CORS

from config import CORS_ORIGINS, DEBUG, FRONTEND_DIR, HOST, PORT, PROJECT_ROOT, SECRET_KEY
from routes import api

app = Flask(__name__, static_folder=None)
app.secret_key = SECRET_KEY
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_HTTPONLY"] = True

CORS(app, origins=CORS_ORIGINS.split(","), supports_credentials=True)
app.register_blueprint(api)

# Static asset folder mappings (URL prefix → filesystem path)
EPIC2 = PROJECT_ROOT / "04_EPIC_2_Frontend_UI_Development"
EPIC3 = PROJECT_ROOT / "05_EPIC_3_Core_Financial_Feature_Development"
EPIC4 = PROJECT_ROOT / "06_EPIC_4_Client_Logic_Integration"

STATIC_ROUTES = {
    "css": EPIC2 / "Glassmorphism Design",
    "css-responsive": EPIC2 / "Responsive Frontend Development",
    "css-dashboard": EPIC2 / "Dashboard UI",
    "css-features": EPIC3,
    "js": EPIC4 / "JavaScript Logic",
    "js-epic3": EPIC3,
    "js-ai": EPIC4 / "Claude AI Integration",
    "js-sheets": EPIC4 / "Google Sheets Integration",
    "components": EPIC2 / "Components",
    "forms": EPIC2 / "Forms",
    "assets": EPIC2 / "Components" / "assets",
}


@app.route("/")
def index():
    """Redirect root to main landing page."""
    return redirect("/pages/index.html")


@app.route("/pages/loan.html")
def serve_loan_page():
    """Serve loan eligibility standalone page from EPIC 3."""
    return send_from_directory(EPIC3 / "Loan Eligibility Checker", "loan.html")


@app.route("/pages/credit.html")
def serve_credit_page():
    """Serve credit analyzer standalone page from EPIC 3."""
    return send_from_directory(EPIC3 / "Credit Score Analyzer", "credit.html")


@app.route("/pages/emi.html")
def serve_emi_page():
    """Serve EMI calculator standalone page from EPIC 3."""
    return send_from_directory(EPIC3 / "EMI Calculator", "emi.html")


@app.route("/pages/<path:filename>")
def serve_pages(filename):
    """Serve HTML pages from Responsive Frontend Development folder."""
    return send_from_directory(FRONTEND_DIR, filename)


@app.route("/css/<path:filename>")
def serve_css(filename):
    """Serve glassmorphism stylesheets."""
    return send_from_directory(STATIC_ROUTES["css"], filename)


@app.route("/css-responsive/<path:filename>")
def serve_css_responsive(filename):
    """Serve responsive and animation stylesheets."""
    return send_from_directory(STATIC_ROUTES["css-responsive"], filename)


@app.route("/css-dashboard/<path:filename>")
def serve_css_dashboard(filename):
    """Serve dashboard stylesheets."""
    return send_from_directory(STATIC_ROUTES["css-dashboard"], filename)


@app.route("/dashboard-ui/<path:filename>")
def serve_dashboard_ui(filename):
    """Serve dashboard JavaScript modules."""
    return send_from_directory(STATIC_ROUTES["css-dashboard"], filename)


@app.route("/css-features/<path:path>")
def serve_css_features(path):
    """Serve EPIC 3 feature stylesheets."""
    full_path = STATIC_ROUTES["css-features"] / path
    return send_from_directory(full_path.parent, full_path.name)


@app.route("/js/<path:filename>")
def serve_js(filename):
    """Serve JavaScript API and client logic files."""
    return send_from_directory(STATIC_ROUTES["js"], filename)


@app.route("/js-epic3/<path:path>")
def serve_js_epic3(path):
    """Serve EPIC 3 financial feature JavaScript modules."""
    full_path = STATIC_ROUTES["js-epic3"] / path
    return send_from_directory(full_path.parent, full_path.name)


@app.route("/js-ai/<path:filename>")
def serve_js_ai(filename):
    """Serve Claude AI integration scripts."""
    return send_from_directory(STATIC_ROUTES["js-ai"], filename)


@app.route("/js-sheets/<path:filename>")
def serve_js_sheets(filename):
    """Serve Google Sheets integration scripts."""
    return send_from_directory(STATIC_ROUTES["js-sheets"], filename)


@app.route("/components/<path:filename>")
def serve_components(filename):
    """Serve reusable UI component scripts."""
    return send_from_directory(STATIC_ROUTES["components"], filename)


@app.route("/forms/<path:filename>")
def serve_forms(filename):
    """Serve form validation scripts."""
    return send_from_directory(STATIC_ROUTES["forms"], filename)


@app.route("/assets/<path:filename>")
def serve_assets(filename):
    """Serve icons, images, and illustrations."""
    return send_from_directory(STATIC_ROUTES["assets"], filename)


if __name__ == "__main__":
    print(f"\n  FinWise AI Server")
    print(f"  Frontend: http://{HOST}:{PORT}/pages/index.html")
    print(f"  API:      http://{HOST}:{PORT}/api/health\n")
    app.run(host=HOST, port=PORT, debug=DEBUG)
