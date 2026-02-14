# 🚀 SKYNITY - Docker Setup Guide

SKYNITY Admin Template এর জন্য সম্পূর্ণ Docker setup গাইড।

## 📋 Prerequisites

নিশ্চিত করুন যে আপনার সিস্টেমে নিচের tools গুলো ইনস্টল করা আছে:

- Docker v29.2.0 বা তার উপরে
- Docker Compose v5.0.2 বা তার উপরে

## 🏗️ Available Files

```
├── Dockerfile                 # Production build
├── Dockerfile.dev             # Development build
├── docker-compose.yml         # Production compose
├── docker-compose.dev.yml     # Development compose
├── .dockerignore              # Docker ignore patterns
├── .env.docker                # Docker environment template
└── README.DOCKER.md           # This file
```

## 🚀 Quick Start

### 1. Environment Setup

প্রথমে environment variables কনফিগার করুন:

```bash
# .env.docker ফাইল কপি করুন
cp .env.docker .env

# .env ফাইল এডিট করে আপনার configuration সেট করুন
# বিশেষভাবে এগুলো পরিবর্তন করুন:
# - POSTGRES_PASSWORD
# - NEXTAUTH_SECRET
# - DATABASE_URL
```

### 2. Production Deployment

**Build এবং Run:**

```bash
# Build করুন
docker compose build

# Start করুন
docker compose up -d

# Logs দেখুন
docker compose logs -f app
```

**Database Migration:**

```bash
# Prisma migrations run করুন
docker compose exec app npx prisma migrate deploy

# অথবা Prisma Studio দিয়ে database manage করুন
docker compose exec app npx prisma studio
```

**Access URLs:**
- App: http://localhost:3000
- Adminer (DB UI): http://localhost:8080

### 3. Development Setup

Development এর জন্য hot reload সহ:

```bash
# Development compose ব্যবহার করুন
docker compose -f docker-compose.dev.yml up -d

# Logs দেখুন
docker compose -f docker-compose.dev.yml logs -f app
```

**Access URLs:**
- App: http://localhost:3001
- Adminer: http://localhost:8081
- PostgreSQL: localhost:5433

## 🔧 Common Commands

### Container Management

```bash
# সব containers start করুন
docker compose up -d

# সব containers stop করুন
docker compose down

# Containers এবং volumes মুছে ফেলুন
docker compose down -v

# Rebuild করুন
docker compose build --no-cache

# Restart করুন
docker compose restart app
```

### Database Commands

```bash
# Database migration
docker compose exec app npx prisma migrate deploy

# Prisma generate
docker compose exec app npx prisma generate

# Database reset (DEV only)
docker compose exec app npx prisma migrate reset

# Prisma Studio
docker compose exec app npx prisma studio

# Database backup
docker compose exec postgres pg_dump -U skynity skynity_db > backup.sql

# Database restore
docker compose exec -T postgres psql -U skynity skynity_db < backup.sql
```

### Logs & Debugging

```bash
# App logs দেখুন
docker compose logs -f app

# Database logs
docker compose logs -f postgres

# সব logs একসাথে
docker compose logs -f

# Container এ shell access
docker compose exec app sh

# Database এ psql access
docker compose exec postgres psql -U skynity -d skynity_db
```

## 🔐 Security Best Practices

### Production এ deploy করার আগে:

1. **Strong Passwords সেট করুন:**
   ```bash
   # Random password generate করুন
   openssl rand -base64 32
   ```

2. **NEXTAUTH_SECRET generate করুন:**
   ```bash
   openssl rand -base64 32
   ```

3. **Adminer service remove করুন:**
   - `docker-compose.yml` থেকে adminer service কমেন্ট আউট করুন

4. **Environment variables secure করুন:**
   - `.env` ফাইল `.gitignore` এ যোগ করুন
   - Production এ secrets management tool ব্যবহার করুন

## 📊 Health Checks

Application এবং database এর health check করুন:

```bash
# App health
curl http://localhost:3000/api/health

# Database health
docker compose exec postgres pg_isready -U skynity

# Container health status
docker compose ps
```

## 🐛 Troubleshooting

### Problem: Container start হচ্ছে না

```bash
# Logs check করুন
docker compose logs app

# Container inspect করুন
docker compose ps
docker inspect skynity-app
```

### Problem: Database connection failed

```bash
# Database চলছে কিনা check করুন
docker compose ps postgres

# Database logs দেখুন
docker compose logs postgres

# DATABASE_URL সঠিক কিনা verify করুন
docker compose exec app printenv DATABASE_URL
```

### Problem: Port already in use

```bash
# .env ফাইলে port পরিবর্তন করুন
APP_PORT=3001
POSTGRES_PORT=5433
ADMINER_PORT=8081

# অথবা running service stop করুন
```

### Problem: Prisma schema changes apply হচ্ছে না

```bash
# Prisma generate করুন
docker compose exec app npx prisma generate

# Migration deploy করুন
docker compose exec app npx prisma migrate deploy

# Container restart করুন
docker compose restart app
```

## 🔄 Update & Rebuild

Code পরিবর্তনের পর rebuild করার জন্য:

```bash
# Production
docker compose down
docker compose build --no-cache
docker compose up -d

# Development (automatic reload - rebuild এর প্রয়োজন নেই)
# শুধু code save করুন
```

## 📦 Volume Management

```bash
# সব volumes দেখুন
docker volume ls

# Volume inspect করুন
docker volume inspect skynity-postgres-data

# Volume backup করুন
docker run --rm -v skynity-postgres-data:/data -v $(pwd):/backup alpine tar czf /backup/postgres-backup.tar.gz -C /data .

# Volume restore করুন
docker run --rm -v skynity-postgres-data:/data -v $(pwd):/backup alpine sh -c "cd /data && tar xzf /backup/postgres-backup.tar.gz"
```

## 🌐 Production Deployment

### Using Docker Compose (Simple)

```bash
# .env file configure করুন production values দিয়ে
NEXT_PUBLIC_APP_URL=https://yourdomain.com
DATABASE_URL=postgresql://user:pass@prod-db:5432/dbname

# Deploy করুন
docker compose -f docker-compose.yml up -d
```

### Using Docker Swarm (Advanced)

```bash
# Swarm initialize করুন
docker swarm init

# Stack deploy করুন
docker stack deploy -c docker-compose.yml skynity

# Status check করুন
docker stack services skynity
```

### Using Kubernetes (Advanced)

Kubernetes deployment এর জন্য separate manifests প্রয়োজন। Contact করুন বিস্তারিত জানতে।

## 📝 Environment Variables Reference

### Required Variables:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - NextAuth.js secret key
- `NEXT_PUBLIC_APP_URL` - Application URL

### Optional Variables:
- `BASEPATH` - App base path (for subdirectory hosting)
- `GOOGLE_CLIENT_ID` - Google OAuth
- `GOOGLE_CLIENT_SECRET` - Google OAuth
- `MAPBOX_ACCESS_TOKEN` - Mapbox maps

সম্পূর্ণ list এর জন্য `.env.docker` ফাইল দেখুন।

## 🆘 Support

সমস্যার সম্মুখীন হলে:
1. এই documentation পুনরায় পড়ুন
2. Logs check করুন: `docker compose logs -f`
3. GitHub issues check করুন
4. Documentation দেখুন: https://demos.pixinvent.com/vuexy-nextjs-admin-template/documentation

---

**Built with ❤️ for SKYNITY**
