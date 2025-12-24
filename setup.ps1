# Fleet Telemetry Dashboard - Quick Setup Script
# This script installs all dependencies for the project

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Fleet Telemetry Dashboard Setup" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Check if Node.js is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

$nodeVersion = node --version
Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green

# Install backend dependencies
Write-Host "`n[1/3] Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install backend dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
Set-Location ..

# Install simulator dependencies
Write-Host "`n[2/3] Installing simulator dependencies..." -ForegroundColor Yellow
Set-Location simulator
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install simulator dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Simulator dependencies installed" -ForegroundColor Green
Set-Location ..

# Install frontend dependencies
Write-Host "`n[3/3] Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location frontend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install frontend dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Frontend dependencies installed" -ForegroundColor Green
Set-Location ..

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Installation Complete! 🎉" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "To run the application, open 3 terminal windows:`n" -ForegroundColor Yellow

Write-Host "Terminal 1 - Backend:" -ForegroundColor Cyan
Write-Host "  cd backend" -ForegroundColor White
Write-Host "  npm run dev`n" -ForegroundColor White

Write-Host "Terminal 2 - Simulator:" -ForegroundColor Cyan
Write-Host "  cd simulator" -ForegroundColor White
Write-Host "  npm run dev`n" -ForegroundColor White

Write-Host "Terminal 3 - Frontend:" -ForegroundColor Cyan
Write-Host "  cd frontend" -ForegroundColor White
Write-Host "  npm run dev`n" -ForegroundColor White

Write-Host "Dashboard will be available at: http://localhost:3000" -ForegroundColor Green
Write-Host "Backend API will be running at: http://localhost:4000`n" -ForegroundColor Green
