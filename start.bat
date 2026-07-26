@echo off
echo =======================================
echo     Starting BloodLink Project...
echo =======================================
echo.

echo Starting Backend Server...
start cmd /k "cd backend && npm start"

echo Starting Frontend Server...
start cmd /k "cd frontend1 && npx serve ."

echo.
echo Both servers are starting in new windows!
echo Once the frontend server starts, look for the local URL (usually http://localhost:3000) and open it in your browser.
echo.
pause
