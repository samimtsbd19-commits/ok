# 🚀 SKYNITY - Docker Quick Start Guide

SKYNITY Admin Template এর জন্য দ্রুত Docker setup এবং deployment গাইড।

## 📦 তৈরি করা Files

### Docker Configuration Files
- ✅ `Dockerfile` - Production build configuration
- ✅ `Dockerfile.dev` - Development build configuration
- ✅ `docker-compose.yml` - Production orchestration
- ✅ `docker-compose.dev.yml` - Development orchestration
- ✅ `.dockerignore` - Docker build optimization
- ✅ `.env.docker` - Environment variables template

### Helper Scripts
- ✅ `start-docker.ps1` - Windows quick start script
- ✅ `start-docker.sh` - Linux/Mac quick start script
- ✅ `Makefile` - Common Docker commands
- ✅ `docker-entrypoint.sh` - Container startup script

### Documentation
- ✅ `README.DOCKER.md` - Comprehensive Docker guide
- ✅ `DOCKER-QUICKSTART.md` - This file

### Application Updates
- ✅ `next.config.ts` - Standalone output enabled
- ✅ `src/app/api/health/route.ts` - Health check endpoint
- ✅ `.gitignore` - Docker entries added

## ⚡ সবচেয়ে সহজ উপায় (Recommended)

### Windows (PowerShell)

```powershell
# Script run করুন
.\start-docker.ps1

# Interactive prompts follow করুন
```

### Linux/Mac (Bash)

```bash
# Script executable করুন
chmod +x start-docker.sh

# Script run করুন
./start-docker.sh

# Interactive prompts follow করুন
```

## 🎯 Manual Setup (3 Steps)

### Step 1: Environment Setup

```bash
# .env file তৈরি করুন
cp .env.docker .env

# .env file edit করুন এবং update করুন:
# - POSTGRES_PASSWORD
# - NEXTAUTH_SECRET (generate: openssl rand -base64 32)
# - DATABASE_URL
```

### Step 2: Build & Start

**Production:**
```bash
docker compose up -d
```

**Development (hot reload):**
```bash
docker compose -f docker-compose.dev.yml up -d
```

### Step 3: Database Migration

```bash
# Production
docker compose exec app npx prisma migrate deploy

# Development
docker compose -f docker-compose.dev.yml exec app npx prisma migrate deploy
```

## 🌐 Access URLs

### Production Mode
- 🌐 Application: http://localhost:3000
- 📊 Adminer (DB UI): http://localhost:8080
- 🏥 Health Check: http://localhost:3000/api/health

### Development Mode
- 🌐 Application: http://localhost:3001
- 📊 Adminer (DB UI): http://localhost:8081
- 🗄️ PostgreSQL: localhost:5433

## 📋 Common Commands

### Using Make (Linux/Mac)

```bash
make help           # Show all commands
make up             # Start production
make dev            # Start development
make logs           # View logs
make down           # Stop containers
make migrate        # Run migrations
make prisma-studio  # Open Prisma Studio
make clean          # Remove everything
```

### Using Docker Compose

```bash
# Production
docker compose up -d              # Start
docker compose down               # Stop
docker compose logs -f app        # View logs
docker compose restart app        # Restart
docker compose exec app sh        # Shell access

# Development
docker compose -f docker-compose.dev.yml up -d
docker compose -f docker-compose.dev.yml down
docker compose -f docker-compose.dev.yml logs -f
```

## 🗄️ Database Management

### Migrations

```bash
# Deploy migrations
docker compose exec app npx prisma migrate deploy

# Create new migration
docker compose exec app npx prisma migrate dev --name migration_name

# Reset database (DEV only!)
docker compose exec app npx prisma migrate reset
```

### Prisma Studio

```bash
# Open Prisma Studio
docker compose exec app npx prisma studio

# Access at http://localhost:5555
```

### Database Shell

```bash
# PostgreSQL shell
docker compose exec postgres psql -U skynity -d skynity_db

# Run SQL commands
\dt                 # List tables
\d table_name       # Describe table
SELECT * FROM ...   # Query data
\q                  # Quit
```

### Backup & Restore

```bash
# Backup
docker compose exec postgres pg_dump -U skynity skynity_db > backup.sql

# Restore
docker compose exec -T postgres psql -U skynity skynity_db < backup.sql
```

## 🔧 Troubleshooting

### Container won't start

```bash
# Check logs
docker compose logs app

# Check status
docker compose ps

# Rebuild
docker compose down
docker compose build --no-cache
docker compose up -d
```

### Database connection error

```bash
# Check database is running
docker compose ps postgres

# Check database logs
docker compose logs postgres

# Verify DATABASE_URL
docker compose exec app printenv DATABASE_URL
```

### Port already in use

```bash
# Edit .env file:
APP_PORT=3001
POSTGRES_PORT=5433
ADMINER_PORT=8081

# Restart
docker compose down
docker compose up -d
```

### Prisma errors

```bash
# Regenerate Prisma client
docker compose exec app npx prisma generate

# Deploy migrations
docker compose exec app npx prisma migrate deploy

# Restart container
docker compose restart app
```

## 🔐 Production Checklist

Before deploying to production:

- [ ] Update `POSTGRES_PASSWORD` in `.env`
- [ ] Generate and set `NEXTAUTH_SECRET`
- [ ] Update `NEXT_PUBLIC_APP_URL` to production domain
- [ ] Update `DATABASE_URL` with production database
- [ ] Remove or disable Adminer service
- [ ] Setup SSL/TLS certificates
- [ ] Configure reverse proxy (Nginx/Traefik)
- [ ] Setup monitoring and logging
- [ ] Configure backup strategy
- [ ] Review security settings

## 📚 Additional Resources

- **Full Documentation:** [README.DOCKER.md](README.DOCKER.md)
- **Vuexy Docs:** https://demos.pixinvent.com/vuexy-nextjs-admin-template/documentation
- **Docker Docs:** https://docs.docker.com
- **Next.js Docs:** https://nextjs.org/docs
- **Prisma Docs:** https://www.prisma.io/docs

## 🆘 Need Help?

1. Check logs: `docker compose logs -f`
2. Review [README.DOCKER.md](README.DOCKER.md)
3. Check Docker/Compose versions
4. Verify .env configuration
5. Check GitHub issues

---

**Built with ❤️ for SKYNITY**

Version: 1.0.0
Last Updated: $(date)
