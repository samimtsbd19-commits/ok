#!/bin/bash
# =====================================
# SKYNITY - Authentication Setup Script
# Automatically sets up authentication system
# =====================================

set -e

echo "🔐 SKYNITY - Authentication Setup"
echo "================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Step 1: Install dependencies
echo -e "${CYAN}📦 Step 1: Installing required packages...${NC}"
pnpm add bcrypt zod
pnpm add -D @types/bcrypt
echo -e "${GREEN}✅ Packages installed${NC}"
echo ""

# Step 2: Generate Prisma Client
echo -e "${CYAN}🔧 Step 2: Generating Prisma Client...${NC}"
pnpm exec prisma generate
echo -e "${GREEN}✅ Prisma Client generated${NC}"
echo ""

# Step 3: Run migrations
echo -e "${CYAN}🗄️  Step 3: Running database migrations...${NC}"
pnpm exec prisma migrate dev --name init_auth
echo -e "${GREEN}✅ Migrations completed${NC}"
echo ""

# Step 4: Seed database
echo -e "${CYAN}🌱 Step 4: Seeding database with default users...${NC}"
pnpm exec tsx src/prisma/seed.ts
echo -e "${GREEN}✅ Database seeded${NC}"
echo ""

# Done
echo -e "${GREEN}🎉 Authentication setup completed successfully!${NC}"
echo ""
echo -e "${CYAN}📝 Default Login Credentials:${NC}"
echo "   Admin: admin@skynity.com / admin123456"
echo "   User: john@example.com / demo123456"
echo ""
echo -e "${YELLOW}⚠️  IMPORTANT: Change default passwords in production!${NC}"
echo ""
echo -e "${CYAN}Next steps:${NC}"
echo "1. Run: pnpm dev"
echo "2. Visit: http://localhost:3000/login"
echo "3. Login with admin credentials"
echo ""
