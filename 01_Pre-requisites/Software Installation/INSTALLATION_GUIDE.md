# FinWise AI — Software Installation Guide

Complete step-by-step instructions for installing all software required to develop, run, and test FinWise AI on Windows, macOS, and Linux.

---

## Installation Summary

| Software | Version | Purpose |
|----------|---------|---------|
| Python | 3.10+ | Backend runtime |
| pip | Latest | Package manager |
| Git | 2.30+ | Version control |
| Web Browser | Latest | Frontend access |
| pytest | Latest | API testing (optional) |
| Gunicorn | 22.0.0 | Production server (included in requirements) |

---

## Windows Installation

### 1. Install Python

1. Download Python 3.10+ from [https://www.python.org/downloads/](https://www.python.org/downloads/).
2. Run the installer.
3. **Check "Add python.exe to PATH"** at the bottom of the first screen.
4. Choose **"Install Now"** or **"Customize"** and ensure pip is included.
5. Verify installation:

   ```powershell
   python --version
   pip --version
   ```

### 2. Install Git

1. Download from [https://git-scm.com/download/win](https://git-scm.com/download/win).
2. Use default options during installation.
3. Verify:

   ```powershell
   git --version
   ```

### 3. Clone or Navigate to Project

If using the existing workspace:

```powershell
cd "c:\pavan\priniciple\frontend\public\project"
```

Or clone from repository:

```powershell
git clone <repository-url>
cd project
```

### 4. Set Up Python Virtual Environment

```powershell
cd "06_EPIC_4_Client_Logic_Integration\API Services"
python -m venv venv
.\venv\Scripts\Activate.ps1
```

If execution policy blocks activation:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 5. Install Python Packages

```powershell
pip install --upgrade pip
pip install -r requirements.txt
```

### 6. Configure Environment

```powershell
copy .env.example .env
```

Edit `.env` with Notepad or your IDE. Minimum setup requires no changes for local development.

### 7. Run the Application

```powershell
python app.py
```

### 8. Install Test Dependencies (Optional)

```powershell
pip install pytest
cd "..\..\07_EPIC_5_Testing_Deployment\Functional Testing"
pytest test_api.py -v
```

---

## macOS Installation

### 1. Install Homebrew (if not installed)

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### 2. Install Python

```bash
brew install python@3.12
python3 --version
pip3 --version
```

### 3. Install Git

```bash
brew install git
git --version
```

### 4. Project Setup

```bash
cd path/to/project/06_EPIC_4_Client_Logic_Integration/API\ Services
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
python app.py
```

---

## Linux (Ubuntu/Debian) Installation

### 1. System Packages

```bash
sudo apt update
sudo apt install -y python3 python3-pip python3-venv git
```

### 2. Project Setup

```bash
cd path/to/project/06_EPIC_4_Client_Logic_Integration/API\ Services
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
python app.py
```

---

## Browser Installation

FinWise AI requires a modern browser with ES6+ JavaScript support.

### Recommended Browsers

| Browser | Minimum Version | Download |
|---------|-----------------|----------|
| Google Chrome | 90+ | [chrome.google.com](https://www.google.com/chrome/) |
| Mozilla Firefox | 88+ | [firefox.com](https://www.mozilla.org/firefox/) |
| Microsoft Edge | 90+ | Pre-installed on Windows 10/11 |
| Safari | 14+ | Pre-installed on macOS |

### Browser Features Used

- `fetch` API with credentials
- CSS `backdrop-filter` (glassmorphism)
- CSS Grid and Flexbox
- ES6 modules via IIFE pattern
- `localStorage` for client-side state

---

## Optional: Claude AI API Key

1. Visit [https://console.anthropic.com/](https://console.anthropic.com/).
2. Sign up or log in.
3. Navigate to **API Keys** → **Create Key**.
4. Copy the key into `.env`:

   ```env
   CLAUDE_API_KEY=sk-ant-api03-xxxxxxxx
   ```

5. Restart `python app.py`.

---

## Optional: Google Sheets Integration

### Prerequisites
- Google account
- Google Sheets access

### Steps

1. Create spreadsheet **FinWise AI Records**.
2. Open **Extensions → Apps Script**.
3. Deploy as web app (see [sheets-auth.md](../../06_EPIC_4_Client_Logic_Integration/Google%20Sheets%20Integration/sheets-auth.md)).
4. Add URL to `.env`:

   ```env
   GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_ID/exec
   ```

---

## Optional: IDE Setup

### Visual Studio Code / Cursor

1. Download from [https://code.visualstudio.com/](https://code.visualstudio.com/) or use Cursor.
2. Install extensions:
   - Python (ms-python.python)
   - Pylance (ms-python.vscode-pylance)
3. Open the `project` folder as workspace root.
4. Select Python interpreter: `./06_EPIC_4_Client_Logic_Integration/API Services/venv/Scripts/python.exe`

### PyCharm

1. Open project folder.
2. Configure interpreter: **File → Settings → Project → Python Interpreter → Add → Existing → venv**.
3. Set working directory to `API Services` for run configuration.

---

## Production Deployment (Gunicorn)

Gunicorn is included in `requirements.txt` for Heroku and similar platforms.

### Manual Production Start

```bash
cd "06_EPIC_4_Client_Logic_Integration/API Services"
source venv/bin/activate  # or .\venv\Scripts\Activate.ps1 on Windows
gunicorn app:app --bind 0.0.0.0:5000 --workers 2 --timeout 60
```

### Heroku

The project includes a `Procfile` in `07_EPIC_5_Testing_Deployment/Deployment/`:

```
web: cd "06_EPIC_4_Client_Logic_Integration/API Services" && gunicorn app:app --bind 0.0.0.0:$PORT
```

---

## Post-Installation Verification Checklist

- [ ] `python --version` shows 3.10+
- [ ] Virtual environment activated
- [ ] `pip install -r requirements.txt` completed without errors
- [ ] `.env` file exists (copied from `.env.example`)
- [ ] `python app.py` starts without errors
- [ ] http://127.0.0.1:5000/api/health returns `"status": "healthy"`
- [ ] http://127.0.0.1:5000/pages/index.html loads landing page
- [ ] Login with `demo@finwise.ai` / `demo123` succeeds
- [ ] Dashboard displays loan, credit, EMI, and AI panels
- [ ] `pytest test_api.py` passes (optional)

---

## Uninstallation

### Remove Virtual Environment

```bash
# Deactivate first
deactivate
rm -rf venv          # macOS/Linux
Remove-Item -Recurse venv  # Windows PowerShell
```

### Remove Python Packages (global)

Only if installed globally (not recommended):

```bash
pip uninstall Flask flask-cors requests python-dotenv gunicorn
```

---

## Related Documentation

- [Environment Setup](../Environment%20Setup/ENVIRONMENT_SETUP.md)
- [Requirements](../Requirement%20Analysis/REQUIREMENTS.md)
- [Main README](../README.md)
