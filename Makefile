# =====================================
# SKYNITY - Docker Makefile
# Quick commands for Docker operations
# =====================================

.PHONY: help build up down logs clean migrate prisma-studio dev dev-down backup restore

# Default target
help:
	@echo "🚀 SKYNITY - Docker Commands"
	@echo ""
	@echo "Production:"
	@echo "  make build          - Build production Docker images"
	@echo "  make up             - Start production containers"
	@echo "  make down           - Stop production containers"
	@echo "  make logs           - View production logs"
	@echo "  make restart        - Restart production containers"
	@echo ""
	@echo "Development:"
	@echo "  make dev            - Start development containers"
	@echo "  make dev-down       - Stop development containers"
	@echo "  make dev-logs       - View development logs"
	@echo ""
	@echo "Database:"
	@echo "  make migrate        - Run Prisma migrations"
	@echo "  make prisma-studio  - Open Prisma Studio"
	@echo "  make db-shell       - Access database shell"
	@echo "  make backup         - Backup database"
	@echo "  make restore        - Restore database"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean          - Remove all containers and volumes"
	@echo "  make rebuild        - Clean rebuild everything"
	@echo "  make shell          - Access app container shell"
	@echo "  make health         - Check application health"

# Production commands
build:
	@echo "🔨 Building production images..."
	docker compose build

up:
	@echo "🚀 Starting production containers..."
	docker compose up -d
	@echo "✅ Application started at http://localhost:3000"
	@echo "📊 Adminer UI at http://localhost:8080"

down:
	@echo "🛑 Stopping production containers..."
	docker compose down

logs:
	@echo "📋 Showing production logs..."
	docker compose logs -f

restart:
	@echo "🔄 Restarting production containers..."
	docker compose restart app

# Development commands
dev:
	@echo "🚀 Starting development containers..."
	docker compose -f docker-compose.dev.yml up -d
	@echo "✅ Development server started at http://localhost:3001"
	@echo "📊 Adminer UI at http://localhost:8081"

dev-down:
	@echo "🛑 Stopping development containers..."
	docker compose -f docker-compose.dev.yml down

dev-logs:
	@echo "📋 Showing development logs..."
	docker compose -f docker-compose.dev.yml logs -f

# Database commands
migrate:
	@echo "🔄 Running Prisma migrations..."
	docker compose exec app npx prisma migrate deploy
	@echo "✅ Migrations completed!"

prisma-studio:
	@echo "🎨 Opening Prisma Studio..."
	docker compose exec app npx prisma studio

db-shell:
	@echo "💻 Accessing database shell..."
	docker compose exec postgres psql -U skynity -d skynity_db

backup:
	@echo "💾 Creating database backup..."
	@mkdir -p backups
	docker compose exec postgres pg_dump -U skynity skynity_db > backups/backup-$$(date +%Y%m%d-%H%M%S).sql
	@echo "✅ Backup created in backups/ directory"

restore:
	@echo "⚠️  This will restore the database from latest backup"
	@read -p "Continue? [y/N] " -n 1 -r; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		latest=$$(ls -t backups/*.sql | head -1); \
		echo "\n🔄 Restoring from $$latest..."; \
		docker compose exec -T postgres psql -U skynity skynity_db < $$latest; \
		echo "✅ Database restored!"; \
	fi

# Utility commands
clean:
	@echo "⚠️  This will remove all containers and volumes!"
	@read -p "Continue? [y/N] " -n 1 -r; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		echo "\n🗑️  Cleaning up..."; \
		docker compose down -v; \
		echo "✅ Cleanup completed!"; \
	fi

rebuild: clean build up
	@echo "✅ Rebuild completed!"

shell:
	@echo "💻 Accessing app container shell..."
	docker compose exec app sh

health:
	@echo "🏥 Checking application health..."
	@curl -s http://localhost:3000/api/health | jq '.' || echo "❌ Application is not responding"
	@echo ""
	@docker compose ps

# Setup command
setup:
	@echo "⚙️  Setting up SKYNITY..."
	@if [ ! -f .env ]; then \
		echo "📝 Creating .env file..."; \
		cp .env.docker .env; \
		echo "⚠️  Please edit .env file with your configuration"; \
	else \
		echo "✅ .env file already exists"; \
	fi
	@echo "✅ Setup completed! Run 'make up' to start"
