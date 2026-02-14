#!/bin/bash
# =====================================
# SKYNITY - Docker Setup Verification
# Checks if all Docker files are present and valid
# =====================================

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}🔍 SKYNITY - Docker Setup Verification${NC}"
echo "========================================"
echo ""

# Track errors
ERRORS=0
WARNINGS=0

# Check function
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✅ $1${NC}"
        return 0
    else
        echo -e "${RED}❌ $1 (MISSING)${NC}"
        ERRORS=$((ERRORS + 1))
        return 1
    fi
}

# Check optional file
check_optional() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✅ $1${NC}"
    else
        echo -e "${YELLOW}⚠️  $1 (OPTIONAL)${NC}"
        WARNINGS=$((WARNINGS + 1))
    fi
}

# Check Docker files
echo -e "${CYAN}📦 Checking Docker Configuration Files...${NC}"
check_file "Dockerfile"
check_file "Dockerfile.dev"
check_file "docker-compose.yml"
check_file "docker-compose.dev.yml"
check_file ".dockerignore"
check_file ".env.docker"
echo ""

# Check helper scripts
echo -e "${CYAN}🔧 Checking Helper Scripts...${NC}"
check_file "start-docker.sh"
check_file "start-docker.ps1"
check_file "Makefile"
check_file "docker-entrypoint.sh"
echo ""

# Check documentation
echo -e "${CYAN}📚 Checking Documentation...${NC}"
check_file "README.DOCKER.md"
check_file "DOCKER-QUICKSTART.md"
echo ""

# Check application files
echo -e "${CYAN}🎯 Checking Application Files...${NC}"
check_file "next.config.ts"
check_file "package.json"
check_file "src/app/api/health/route.ts"
check_file "src/prisma/schema.prisma"
echo ""

# Check environment file
echo -e "${CYAN}⚙️  Checking Environment Configuration...${NC}"
if [ -f ".env" ]; then
    echo -e "${GREEN}✅ .env file exists${NC}"

    # Check critical variables
    if grep -q "POSTGRES_PASSWORD=skynity_secure_password_2024" .env; then
        echo -e "${YELLOW}⚠️  WARNING: Default POSTGRES_PASSWORD detected!${NC}"
        echo -e "${YELLOW}   Please change it for security!${NC}"
        WARNINGS=$((WARNINGS + 1))
    fi

    if grep -q "NEXTAUTH_SECRET=change-this" .env; then
        echo -e "${YELLOW}⚠️  WARNING: Default NEXTAUTH_SECRET detected!${NC}"
        echo -e "${YELLOW}   Please generate a secure secret!${NC}"
        WARNINGS=$((WARNINGS + 1))
    fi
else
    echo -e "${YELLOW}⚠️  .env file not found${NC}"
    echo -e "${YELLOW}   Run: cp .env.docker .env${NC}"
    WARNINGS=$((WARNINGS + 1))
fi
echo ""

# Check Docker installation
echo -e "${CYAN}🐳 Checking Docker Installation...${NC}"
if command -v docker &> /dev/null; then
    DOCKER_VERSION=$(docker --version)
    echo -e "${GREEN}✅ Docker: $DOCKER_VERSION${NC}"
else
    echo -e "${RED}❌ Docker not installed!${NC}"
    ERRORS=$((ERRORS + 1))
fi

if command -v docker compose &> /dev/null; then
    COMPOSE_VERSION=$(docker compose version)
    echo -e "${GREEN}✅ Docker Compose: $COMPOSE_VERSION${NC}"
else
    echo -e "${RED}❌ Docker Compose not installed!${NC}"
    ERRORS=$((ERRORS + 1))
fi
echo ""

# Validate docker-compose.yml
echo -e "${CYAN}🔍 Validating Docker Compose Configuration...${NC}"
if command -v docker compose &> /dev/null; then
    if docker compose config > /dev/null 2>&1; then
        echo -e "${GREEN}✅ docker-compose.yml is valid${NC}"
    else
        echo -e "${RED}❌ docker-compose.yml has errors${NC}"
        docker compose config
        ERRORS=$((ERRORS + 1))
    fi

    if docker compose -f docker-compose.dev.yml config > /dev/null 2>&1; then
        echo -e "${GREEN}✅ docker-compose.dev.yml is valid${NC}"
    else
        echo -e "${RED}❌ docker-compose.dev.yml has errors${NC}"
        ERRORS=$((ERRORS + 1))
    fi
fi
echo ""

# Check Dockerfile syntax
echo -e "${CYAN}🔍 Checking Dockerfile Syntax...${NC}"
if command -v docker &> /dev/null; then
    if docker build -f Dockerfile --target deps -t test-build . --dry-run > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Dockerfile syntax is valid${NC}"
    else
        echo -e "${YELLOW}⚠️  Could not validate Dockerfile (this is normal)${NC}"
    fi
fi
echo ""

# Check permissions (Linux/Mac)
if [[ "$OSTYPE" != "msys" && "$OSTYPE" != "win32" ]]; then
    echo -e "${CYAN}🔐 Checking File Permissions...${NC}"
    if [ -x "start-docker.sh" ]; then
        echo -e "${GREEN}✅ start-docker.sh is executable${NC}"
    else
        echo -e "${YELLOW}⚠️  start-docker.sh is not executable${NC}"
        echo -e "${YELLOW}   Run: chmod +x start-docker.sh${NC}"
        WARNINGS=$((WARNINGS + 1))
    fi

    if [ -x "docker-entrypoint.sh" ]; then
        echo -e "${GREEN}✅ docker-entrypoint.sh is executable${NC}"
    else
        echo -e "${YELLOW}⚠️  docker-entrypoint.sh is not executable${NC}"
        echo -e "${YELLOW}   Run: chmod +x docker-entrypoint.sh${NC}"
        WARNINGS=$((WARNINGS + 1))
    fi

    if [ -x "verify-docker-setup.sh" ]; then
        echo -e "${GREEN}✅ verify-docker-setup.sh is executable${NC}"
    else
        echo -e "${YELLOW}⚠️  verify-docker-setup.sh is not executable${NC}"
        echo -e "${YELLOW}   Run: chmod +x verify-docker-setup.sh${NC}"
        WARNINGS=$((WARNINGS + 1))
    fi
    echo ""
fi

# Summary
echo "========================================"
echo -e "${CYAN}📊 Verification Summary${NC}"
echo "========================================"
if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✅ Perfect! All checks passed!${NC}"
    echo ""
    echo -e "${CYAN}🚀 Ready to deploy!${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Review and update .env file"
    echo "2. Run: ./start-docker.sh (or start-docker.ps1 on Windows)"
    echo "3. Access: http://localhost:3000"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠️  Setup complete with $WARNINGS warning(s)${NC}"
    echo ""
    echo "You can proceed, but please review the warnings above."
    exit 0
else
    echo -e "${RED}❌ Setup incomplete: $ERRORS error(s), $WARNINGS warning(s)${NC}"
    echo ""
    echo "Please fix the errors above before proceeding."
    exit 1
fi
