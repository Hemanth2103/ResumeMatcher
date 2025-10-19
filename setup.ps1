# Resume-JD Matcher Installation Script for Windows PowerShell

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Resume-JD Matcher Setup" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "Node.js is installed: $nodeVersion" -ForegroundColor Green
}
catch {
    Write-Host "Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check if MongoDB is installed
try {
    $mongoVersion = mongod --version
    Write-Host "MongoDB is installed" -ForegroundColor Green
}
catch {
    Write-Host "MongoDB may not be installed or not in PATH" -ForegroundColor Yellow
    Write-Host "Please ensure MongoDB is installed and running" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Yellow
Write-Host ""

# Install root dependencies
Write-Host "1. Installing root dependencies..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install root dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "Root dependencies installed" -ForegroundColor Green
Write-Host ""

# Install server dependencies
Write-Host "2. Installing server dependencies..." -ForegroundColor Cyan
Set-Location server
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install server dependencies" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Write-Host "Server dependencies installed" -ForegroundColor Green
Set-Location ..
Write-Host ""

# Install client dependencies
Write-Host "3. Installing client dependencies..." -ForegroundColor Cyan
Set-Location client
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install client dependencies" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Write-Host "Client dependencies installed" -ForegroundColor Green
Set-Location ..
Write-Host ""

# Create environment files
Write-Host "4. Setting up environment files..." -ForegroundColor Cyan

# Server .env
if (-not (Test-Path "server\.env")) {
    Copy-Item "server\.env.example" "server\.env"
    Write-Host "Created server/.env file" -ForegroundColor Green
    Write-Host "Please update server/.env with your configuration" -ForegroundColor Yellow
}
else {
    Write-Host "server/.env already exists" -ForegroundColor Green
}

# Client .env
if (-not (Test-Path "client\.env")) {
    Copy-Item "client\.env.example" "client\.env"
    Write-Host "Created client/.env file" -ForegroundColor Green
}
else {
    Write-Host "client/.env already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Ensure MongoDB is running" -ForegroundColor White
Write-Host "2. Update server/.env with your configuration" -ForegroundColor White
Write-Host "3. Run 'npm run dev' to start the application" -ForegroundColor White
Write-Host ""
Write-Host "To start the application now, run:" -ForegroundColor Yellow
Write-Host "  npm run dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "The application will be available at:" -ForegroundColor Yellow
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Backend: http://localhost:5000" -ForegroundColor Cyan
Write-Host ""
