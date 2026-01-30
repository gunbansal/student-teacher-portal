#!/bin/bash

echo "============================================"
echo "Student-Teacher Portal - Setup Script"
echo "============================================"

echo ""
echo "Setting up Backend..."
cd backend

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
else
    echo "Backend dependencies already installed"
fi

if [ ! -d "uploads" ]; then
    echo "Creating uploads directory..."
    mkdir uploads
fi

echo "Backend setup complete!"

cd ..

echo ""
echo "Setting up Frontend..."
cd frontend

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
else
    echo "Frontend dependencies already installed"
fi

echo "Frontend setup complete!"

cd ..

echo ""
echo "============================================"
echo "Setup Complete!"
echo "============================================"
echo ""
echo "To start the application:"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend"
echo "  npm start"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd frontend"
echo "  npm start"
echo ""
echo "Frontend will open at: http://localhost:3000"
echo "Backend runs on: http://localhost:5000"
echo "Database: database/portal.db (open with DB Browser for SQLite)"
echo ""
echo "============================================"
