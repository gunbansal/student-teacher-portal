#!/bin/bash

echo "============================================"
echo "Starting Student-Teacher Portal"
echo "============================================"

echo ""
echo "Starting Backend Server..."
cd backend
npm start &
BACKEND_PID=$!

echo ""
echo "Starting Frontend Development Server..."
sleep 3
cd ../frontend
npm start &
FRONTEND_PID=$!

echo ""
echo "============================================"
echo "Both servers are starting..."
echo "============================================"
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend: http://localhost:5000"
echo "Database: database/portal.db"
echo ""
echo "Press Ctrl+C to stop the servers."
echo "============================================"

wait
