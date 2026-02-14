# =====================================
# SKYNITY - Authentication Setup Script
# Automatically sets up authentication system
# =====================================

Write-Host "🔐 SKYNITY - Authentication Setup" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Install dependencies
Write-Host "📦 Step 1: Installing required packages..." -ForegroundColor Cyan
pnpm add bcrypt zod
pnpm add -D @types/bcrypt
Write-Host "✅ Packages installed" -ForegroundColor Green
Write-Host ""

# Step 2: Generate Prisma Client
Write-Host "🔧 Step 2: Generating Prisma Client..." -ForegroundColor Cyan
pnpm exec prisma generate
Write-Host "✅ Prisma Client generated" -ForegroundColor Green
Write-Host ""

# Step 3: Run migrations
Write-Host "🗄️  Step 3: Running database migrations..." -ForegroundColor Cyan
pnpm exec prisma migrate dev --name init_auth
Write-Host "✅ Migrations completed" -ForegroundColor Green
Write-Host ""

# Step 4: Seed database
Write-Host "🌱 Step 4: Seeding database with default users..." -ForegroundColor Cyan
pnpm exec tsx src/prisma/seed.ts
Write-Host "✅ Database seeded" -ForegroundColor Green
Write-Host ""

# Done
Write-Host "🎉 Authentication setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Default Login Credentials:" -ForegroundColor Cyan
Write-Host "   Admin: admin@skynity.com / admin123456" -ForegroundColor White
Write-Host "   User: john@example.com / demo123456" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  IMPORTANT: Change default passwords in production!" -ForegroundColor Yellow
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run: pnpm dev" -ForegroundColor White
Write-Host "2. Visit: http://localhost:3000/login" -ForegroundColor White
Write-Host "3. Login with admin credentials" -ForegroundColor White
Write-Host ""
