#!/bin/bash

# Fleet Telemetry Dashboard - Quick Setup Script
# This script installs all dependencies for the project

echo ""
echo "========================================"
echo "  Fleet Telemetry Dashboard Setup"
echo "========================================"
echo ""

# Check if Node.js is installed
echo "Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node --version)
echo "✓ Node.js version: $NODE_VERSION"

# Install backend dependencies
echo ""
echo "[1/3] Installing backend dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install backend dependencies"
    exit 1
fi
echo "✓ Backend dependencies installed"
cd ..

# Install simulator dependencies
echo ""
echo "[2/3] Installing simulator dependencies..."
cd simulator
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install simulator dependencies"
    exit 1
fi
echo "✓ Simulator dependencies installed"
cd ..

# Install frontend dependencies
echo ""
echo "[3/3] Installing frontend dependencies..."
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install frontend dependencies"
    exit 1
fi
echo "✓ Frontend dependencies installed"
cd ..

echo ""
echo "========================================"
echo "  Installation Complete! 🎉"
echo "========================================"
echo ""

echo "To run the application, open 3 terminal windows:"
echo ""

echo "Terminal 1 - Backend:"
echo "  cd backend"
echo "  npm run dev"
echo ""

echo "Terminal 2 - Simulator:"
echo "  cd simulator"
echo "  npm run dev"
echo ""

echo "Terminal 3 - Frontend:"
echo "  cd frontend"
echo "  npm run dev"
echo ""

echo "Dashboard will be available at: http://localhost:3000"
echo "Backend API will be running at: http://localhost:4000"
echo ""
