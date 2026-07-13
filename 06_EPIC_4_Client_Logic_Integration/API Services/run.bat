@echo off
REM FinWise AI — Windows run script
cd /d "%~dp0"
echo Installing dependencies...
pip install -r requirements.txt
echo.
echo Starting FinWise AI server...
echo Frontend: http://127.0.0.1:5000/pages/index.html
echo API:      http://127.0.0.1:5000/api/health
echo Demo:     demo@finwise.ai / demo123
echo.
python app.py
