#!/bin/bash
# =====================================
# SKYNITY - Linux/Mac Docker Startup Script
# Bash script for quick Docker setup
# =====================================

set -e

echo "🚀 SKYNITY Docker Setup"
echo "========================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Check if Docker is installed
echo -e "${YELLOW}🔍 Checking Docker installation...${NC}"
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker not found! Please install Docker first.${NC}"
    echo -e "${YELLOW}Visit: https://docs.docker.com/get-docker/${NC}"
    exit 1
fi

DOCKER_VERSION=$(docker --version)
echo -e "${GREEN}✅ Docker found: $DOCKER_VERSION${NC}"

# Check if Docker Compose is installed
if ! command -v docker compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose not found!${NC}"
    exit 1
fi

COMPOSE_VERSION=$(docker compose version)
echo -e "${GREEN}✅ Docker Compose found: $COMPOSE_VERSION${NC}"

echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}📝 Creating .env file from template...${NC}"
    cp .env.docker .env
    echo -e "${GREEN}✅ .env file created!${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANT: Please edit .env file and update:${NC}"
    echo -e "${YELLOW}   - POSTGRES_PASSWORD${NC}"
    echo -e "${YELLOW}   - NEXTAUTH_SECRET (generate with: openssl rand -base64 32)${NC}"
    echo -e "${YELLOW}   - DATABASE_URL${NC}"
    echo ""

    read -p "Have you updated the .env file? (y/N): " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${RED}❌ Setup cancelled. Please update .env file and run this script again.${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✅ .env file found!${NC}"
fi

echo ""

# Ask which mode to run
echo -e "${CYAN}Select mode:${NC}"
echo "1. Production (default)"
echo "2. Development (with hot reload)"
read -p "Enter choice (1 or 2): " mode

if [ "$mode" = "2" ]; then
    echo ""
    echo -e "${CYAN}🔨 Starting Development mode...${NC}"
    docker compose -f docker-compose.dev.yml down
    docker compose -f docker-compose.dev.yml build
    docker compose -f docker-compose.dev.yml up -d

    echo ""
    echo -e "${GREEN}✅ Development server started!${NC}"
    echo -e "${CYAN}   Application: http://localhost:3001${NC}"
    echo -e "${CYAN}   Adminer UI: http://localhost:8081${NC}"
    echo ""
    echo -e "${YELLOW}📋 View logs: docker compose -f docker-compose.dev.yml logs -f${NC}"
else
    echo ""
    echo -e "${CYAN}🔨 Starting Production mode...${NC}"
    docker compose down
    docker compose build
    docker compose up -d

    echo ""
    echo -e "${YELLOW}⏳ Waiting for application to start...${NC}"
    sleep 5

    echo ""
    echo -e "${YELLOW}🔄 Running database migrations...${NC}"
    docker compose exec app npx prisma migrate deploy

    echo ""
    echo -e "${GREEN}✅ Production server started!${NC}"
    echo -e "${CYAN}   Application: http://localhost:3000${NC}"
    echo -e "${CYAN}   Adminer UI: http://localhost:8080${NC}"
    echo ""
    echo -e "${YELLOW}📋 View logs: docker compose logs -f${NC}"
fi

echo ""
echo -e "${GREEN}🎉 Setup completed successfully!${NC}"
echo ""
echo -e "${CYAN}Common commands:${NC}"
echo "  docker compose logs -f          - View logs"
echo "  docker compose down             - Stop containers"
echo "  docker compose restart app      - Restart app"
echo "  docker compose exec app sh      - Access container"
echo ""
