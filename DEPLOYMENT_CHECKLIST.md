# SKYNITY – Dokploy Deployment Checklist

প্রোডাকশন ডিপ্লয়ের আগে নিচের আইটেমগুলো চেক করুন।

---

## 1. Dockerfile

- [ ] **Prisma client generation** – Builder stage-এ `npx prisma generate --schema=./src/prisma/schema.prisma` আছে
- [ ] **Alpine/OpenSSL** – Builder ও runner stage-এ `openssl` ইন্সটল আছে (Prisma এর জন্য)
- [ ] **Prisma in runner** – Runner stage-এ `src/prisma`, `node_modules/.prisma`, `@prisma`, `prisma` কপি করা আছে
- [ ] **Migration on start** – CMD-এ `prisma migrate deploy` তারপর `node server.js` চলে
- [ ] **Multi-stage** – deps → builder → runner, Node 20 Alpine ব্যবহার করা

---

## 2. .dockerignore

- [ ] **ফাইল আছে** – প্রজেক্ট রুটে `.dockerignore` আছে
- [ ] **Exclude** – `node_modules`, `.next`, `.env`, `.git`, tests, docs exclude করা
- [ ] **মাইগ্রেশন রাখা** – `src/prisma/migrations` এবং `src/prisma/schema.prisma` exclude **না** করা (মাইগ্রেশন ইমেজে থাকবে)

---

## 3. Database migration

- [ ] **npm script** – `npm run migrate:deploy` অথবা `npm run db:migrate:deploy` চলে
- [ ] **Scripts** – `scripts/migrate-deploy.sh` (Linux) এবং `scripts/migrate-deploy.js` (Windows/Node) আছে
- [ ] **Docker** – কনটেইনার স্টার্টে Dockerfile CMD দিয়ে `prisma migrate deploy` রান হয়
- [ ] **Schema path** – সব জায়গায় `--schema=./src/prisma/schema.prisma` ব্যবহার করা

---

## 4. Health check endpoint

- [ ] **Route** – `GET /api/health` রাউট আছে (`src/app/api/health/route.ts`)
- [ ] **200** – অ্যাপ + DB ঠিক থাকলে `status: 'ok'` এবং HTTP **200**
- [ ] **503** – DB কানেক্ট না থাকলে `status: 'degraded'` এবং HTTP **503**
- [ ] **500** – অপ্রত্যাশিত এরর হলে HTTP **500**
- [ ] **Dockerfile** – HEALTHCHECK `http://localhost:3000/api/health` ব্যবহার করছে

---

## 5. Environment (Dokploy)

- [ ] **App env** – Next.js অ্যাপের Environment ট্যাবে ভেরিয়েবল সেট (DB সেবার env নয়)
- [ ] **DATABASE_URL** – PostgreSQL-এর Internal Connection URL + `?schema=public`
- [ ] **NEXTAUTH_URL** – অ্যাপের পুরো URL (যেমন `https://admin.skynity.cloud`)
- [ ] **NEXTAUTH_SECRET** – মিনিমাম ৩২ ক্যারেক্টার সিকিউর র্যান্ডম স্ট্রিং
- [ ] **NODE_ENV** – `production`

---

## 6. Build & run (লোকাল টেস্ট)

- [ ] **Lock file** – `npm install` বা `npm ci` দিয়ে `package-lock.json` আপডেট আছে
- [ ] **Build** – `npm run build` কোনো এরর ছাড়া সম্পন্ন হয়
- [ ] **Docker build** – `docker build -t skynity-admin .` সফল
- [ ] **Docker run** – `docker run -p 3000:3000 -e DATABASE_URL=... skynity-admin` দিয়ে অ্যাপ চলে এবং `/api/health` 200 দেয়

---

## 7. Prisma

- [ ] **Schema** – `src/prisma/schema.prisma`-এ `datasource db { provider = "postgresql" url = env("DATABASE_URL") }`
- [ ] **Binary targets** – Alpine এর জন্য `linux-musl-openssl-3.0.x` (অপশনাল) generator-এ আছে
- [ ] **Migrations** – `src/prisma/migrations` ফোল্ডার এবং মাইগ্রেশন ফাইলগুলো রিপোতে আছে

---

## 8. Next.js config

- [ ] **Standalone** – `next.config.ts`-এ `output: 'standalone'` সেট
- [ ] **Port** – অ্যাপ পোর্ট **3000** (Dockerfile ও Dokploy-এ একই)

---

## Quick verification commands

```bash
# Migrate (env এ DATABASE_URL থাকতে হবে)
npm run migrate:deploy

# Local Docker build + run
npm run docker:build
docker run -p 3000:3000 -e DATABASE_URL="postgresql://..." -e NEXTAUTH_SECRET=xxx -e NEXTAUTH_URL=http://localhost:3000 skynity-admin

# Health check
curl -s http://localhost:3000/api/health | head -5
```

সব বক্স টিক দিয়ে নিশ্চিত হলে Dokploy-এ ডিপ্লয় করুন।
