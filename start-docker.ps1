# =====================================
# SKYNITY - Windows Docker Startup Script
# PowerShell script for quick Docker setup
# =====================================

Write-Host "🚀 SKYNITY Docker Setup" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is installed
Write-Host "🔍 Checking Docker installation..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker found: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker not found! Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "Download from: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Check if Docker Compose is installed
try {
    $composeVersion = docker compose version
    Write-Host "✅ Docker Compose found: $composeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Compose not found!" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check if .env file exists
if (-Not (Test-Path ".env")) {
    Write-Host "📝 Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item ".env.docker" ".env"
    Write-Host "✅ .env file created!" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Please edit .env file and update:" -ForegroundColor Yellow
    Write-Host "   - POSTGRES_PASSWORD" -ForegroundColor Yellow
    Write-Host "   - NEXTAUTH_SECRET (generate with: openssl rand -base64 32)" -ForegroundColor Yellow
    Write-Host "   - DATABASE_URL" -ForegroundColor Yellow
    Write-Host ""

    $continue = Read-Host "Have you updated the .env file? (y/N)"
    if ($continue -ne "y" -and $continue -ne "Y") {
        Write-Host "❌ Setup cancelled. Please update .env file and run this script again." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ .env file found!" -ForegroundColor Green
}

Write-Host ""

# Ask which mode to run
Write-Host "Select mode:" -ForegroundColor Cyan
Write-Host "1. Production (default)" -ForegroundColor White
Write-Host "2. Development (with hot reload)" -ForegroundColor White
$mode = Read-Host "Enter choice (1 or 2)"

if ($mode -eq "2") {
    Write-Host ""
    Write-Host "🔨 Starting Development mode..." -ForegroundColor Cyan
    docker compose -f docker-compose.dev.yml down
    docker compose -f docker-compose.dev.yml build
    docker compose -f docker-compose.dev.yml up -d

    Write-Host ""
    Write-Host "✅ Development server started!" -ForegroundColor Green
    Write-Host "   Application: http://localhost:3001" -ForegroundColor Cyan
    Write-Host "   Adminer UI: http://localhost:8081" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📋 View logs: docker compose -f docker-compose.dev.yml logs -f" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "🔨 Starting Production mode..." -ForegroundColor Cyan
    docker compose down
    docker compose build
    docker compose up -d

    Write-Host ""
    Write-Host "⏳ Waiting for application to start..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5

    Write-Host ""
    Write-Host "🔄 Running database migrations..." -ForegroundColor Yellow
    docker compose exec app npx prisma migrate deploy

    Write-Host ""
    Write-Host "✅ Production server started!" -ForegroundColor Green
    Write-Host "   Application: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "   Adminer UI: http://localhost:8080" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📋 View logs: docker compose logs -f" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Common commands:" -ForegroundColor Cyan
Write-Host "  docker compose logs -f          - View logs" -ForegroundColor White
Write-Host "  docker compose down             - Stop containers" -ForegroundColor White
Write-Host "  docker compose restart app      - Restart app" -ForegroundColor White
Write-Host "  docker compose exec app sh      - Access container" -ForegroundColor White
Write-Host ""
