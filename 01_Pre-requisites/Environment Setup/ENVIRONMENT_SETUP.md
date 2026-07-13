# FinWise AI — Environment Setup

This guide walks through configuring your development and production environments for FinWise AI, including Python, environment variables, API keys, and optional integrations.

---

## Overview

FinWise AI runs as a single Flask process that serves both the REST API and static frontend assets. No separate frontend build step or Node.js runtime is required.

| Component | Requirement |
|-----------|-------------|
| Python | 3.10 or higher |
| pip | Latest version recommended |
| Virtual environment | Strongly recommended |
| Claude API key | Optional (local AI fallback available) |
| Google Sheets webhook | Optional (local JSON fallback available) |

---

## Step 1: Verify Python Installation

### Windows

```powershell
python --version
pip --version
```

Expected output: `Python 3.10.x` or higher.

If Python is not installed, download from [python.org](https://www.python.org/downloads/) and ensure **"Add Python to PATH"** is checked during installation.

### macOS / Linux

```bash
python3 --version
pip3 --version
```

---

## Step 2: Create a Virtual Environment

Using a virtual environment isolates FinWise AI dependencies from system Python packages.

### Windows (PowerShell)

```powershell
cd "c:\pavan\priniciple\frontend\public\project\06_EPIC_4_Client_Logic_Integration\API Services"
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### macOS / Linux

```bash
cd "06_EPIC_4_Client_Logic_Integration/API Services"
python3 -m venv venv
source venv/bin/activate
```

When activated, your terminal prompt shows `(venv)`.

---

## Step 3: Install Python Dependencies

With the virtual environment active:

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

Installed packages:

| Package | Version | Purpose |
|---------|---------|---------|
| Flask | 3.0.3 | Web framework and API server |
| flask-cors | 4.0.1 | Cross-origin request handling |
| requests | 2.32.3 | HTTP client for Claude and Sheets |
| python-dotenv | 1.0.1 | Load `.env` configuration |
| gunicorn | 22.0.0 | Production WSGI server |

---

## Step 4: Configure Environment Variables

### Create the `.env` File

Copy the example template:

```bash
copy .env.example .env
```

On macOS/Linux:

```bash
cp .env.example .env
```

### Environment Variable Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SECRET_KEY` | Production | `finwise-ai-dev-secret-change-in-production` | Flask session signing key |
| `FLASK_DEBUG` | No | `true` | Enable debug mode and auto-reload |
| `FLASK_HOST` | No | `0.0.0.0` | Bind address |
| `FLASK_PORT` | No | `5000` | Server port |
| `CLAUDE_API_KEY` | No | *(empty)* | Anthropic API key for AI advisor |
| `CLAUDE_MODEL` | No | `claude-sonnet-4-20250514` | Claude model identifier |
| `GOOGLE_SHEETS_WEBHOOK_URL` | No | *(empty)* | Apps Script web app URL |
| `CORS_ORIGINS` | No | `*` | Comma-separated allowed origins |

### Example `.env` (Development)

```env
SECRET_KEY=finwise-dev-key-change-me
FLASK_DEBUG=true
FLASK_HOST=127.0.0.1
FLASK_PORT=5000
CLAUDE_API_KEY=
GOOGLE_SHEETS_WEBHOOK_URL=
CORS_ORIGINS=*
```

### Example `.env` (Production)

```env
SECRET_KEY=<generate-a-strong-random-64-char-key>
FLASK_DEBUG=false
FLASK_HOST=0.0.0.0
FLASK_PORT=5000
CLAUDE_API_KEY=sk-ant-api03-...
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/ABC123/exec
CORS_ORIGINS=https://yourdomain.com
```

---

## Step 5: Claude AI Setup (Optional)

1. Create an account at [console.anthropic.com](https://console.anthropic.com/).
2. Generate an API key under **API Keys**.
3. Add to `.env`:

   ```env
   CLAUDE_API_KEY=sk-ant-api03-your-key-here
   CLAUDE_MODEL=claude-sonnet-4-20250514
   ```

4. Restart the Flask server.
5. Verify via health endpoint:

   ```bash
   curl http://127.0.0.1:5000/api/health
   ```

   Response should include `"claude_configured": true`.

**Fallback behavior:** When no API key is set or the Claude request fails, the `/api/ai/advice` endpoint returns rule-based local tips with `"source": "local"`.

---

## Step 6: Google Sheets Setup (Optional)

1. Create a Google Sheet named **FinWise AI Records**.
2. Add headers: `Timestamp | Type | Name | Income | Amount | Score | Result`
3. Deploy an Apps Script web app (see [sheets-auth.md](../../06_EPIC_4_Client_Logic_Integration/Google%20Sheets%20Integration/sheets-auth.md)).
4. Add the deployment URL to `.env`:

   ```env
   GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   ```

5. Restart the server and verify `"sheets_configured": true` in `/api/health`.

**Fallback behavior:** Records are saved to `data/sheet_exports.json` when the webhook is not configured.

---

## Step 7: Data Directory

The `data/` folder is created automatically on first run. Pre-seeded files include:

| File | Contents |
|------|----------|
| `users.json` | Demo user (`demo@finwise.ai`) and sample accounts |
| `loan_records.json` | Loan eligibility check history |
| `credit_reports.json` | Credit analysis history |
| `sample_sheet_data.json` | Sample export data |

No manual database setup is required.

---

## Step 8: Start the Development Server

```bash
python app.py
```

Expected console output:

```
  FinWise AI Server
  Frontend: http://127.0.0.1:5000/pages/index.html
  API:      http://127.0.0.1:5000/api/health
```

---

## Step 9: Verify the Setup

### Health Check

```bash
curl http://127.0.0.1:5000/api/health
```

### Demo Login

```bash
curl -X POST http://127.0.0.1:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"demo@finwise.ai\",\"password\":\"demo123\"}"
```

### Browser Access

Open http://127.0.0.1:5000/pages/index.html and sign in with demo credentials.

---

## IDE Configuration

### VS Code / Cursor

Recommended extensions:

- **Python** (Microsoft) — IntelliSense and debugging
- **Pylance** — Type checking
- **REST Client** or **Thunder Client** — API testing

Launch configuration (`.vscode/launch.json`):

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "FinWise AI Flask",
      "type": "debugpy",
      "request": "launch",
      "program": "${workspaceFolder}/06_EPIC_4_Client_Logic_Integration/API Services/app.py",
      "console": "integratedTerminal",
      "cwd": "${workspaceFolder}/06_EPIC_4_Client_Logic_Integration/API Services"
    }
  ]
}
```

---

## Production Environment Notes

| Setting | Recommendation |
|---------|----------------|
| `FLASK_DEBUG` | Set to `false` |
| `SECRET_KEY` | Use a cryptographically random value |
| WSGI server | Use Gunicorn via Procfile |
| HTTPS | Terminate SSL at reverse proxy (Nginx, Cloudflare) |
| CORS | Restrict to your domain |
| API keys | Store in platform secrets (Heroku Config Vars, etc.) |

Gunicorn command:

```bash
gunicorn app:app --bind 0.0.0.0:5000 --workers 2
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `ModuleNotFoundError: flask` | Activate venv and run `pip install -r requirements.txt` |
| Port 5000 in use | Change `FLASK_PORT` in `.env` or stop conflicting process |
| CORS errors | Ensure `CORS_ORIGINS` includes your frontend origin |
| Claude returns local tips | Verify `CLAUDE_API_KEY` and network access to `api.anthropic.com` |
| Sheets not storing | Check webhook URL and Apps Script deployment permissions |
| Static files 404 | Always access pages via Flask server, not `file://` protocol |

---

## Next Steps

- [Installation Guide](../Software%20Installation/INSTALLATION_GUIDE.md) — Step-by-step software installation
- [Requirements](../Requirement%20Analysis/REQUIREMENTS.md) — Hardware and software requirements
- [API Documentation](../../06_EPIC_4_Client_Logic_Integration/API%20Services/API_DOCUMENTATION.md) — Full endpoint reference
