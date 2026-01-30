@echo off
echo ============================================
echo Starting Student-Teacher Portal
echo ============================================

echo.
echo Starting Backend Server...
start cmd /k "cd backend && npm start"

echo.
echo Starting Frontend Development Server...
timeout /t 3 /nobreak
start cmd /k "cd frontend && npm start"

echo.
echo ============================================
echo Both servers are starting...
echo ============================================
echo.
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo Database: database/portal.db
echo.
echo Close the command windows to stop the servers.
echo ============================================

pause
