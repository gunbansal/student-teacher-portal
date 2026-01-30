@echo off
echo ============================================
echo Student-Teacher Portal - Setup Script
echo ============================================

echo.
echo Setting up Backend...
cd backend

if not exist node_modules (
    echo Installing backend dependencies...
    call npm install
) else (
    echo Backend dependencies already installed
)

if not exist uploads (
    echo Creating uploads directory...
    mkdir uploads
)

echo Backend setup complete!

cd ..

echo.
echo Setting up Frontend...
cd frontend

if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
) else (
    echo Frontend dependencies already installed
)

echo Frontend setup complete!

cd ..

echo.
echo ============================================
echo Setup Complete!
echo ============================================
echo.
echo To start the application:
echo.
echo Terminal 1 (Backend):
echo   cd backend
echo   npm start
echo.
echo Terminal 2 (Frontend):
echo   cd frontend
echo   npm start
echo.
echo Frontend will open at: http://localhost:3000
echo Backend runs on: http://localhost:5000
echo Database: database/portal.db (open with DB Browser for SQLite)
echo.
echo ============================================

pause
