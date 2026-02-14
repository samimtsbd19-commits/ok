# =====================================
# SKYNITY - Production Dockerfile for Dokploy
# Next.js 16 standalone + Prisma + PostgreSQL
# Node.js 20.x | npm only
# =====================================

# -----------------------------------------------------------------------------
# Stage 1: Dependencies (native build tools for bcrypt)
# -----------------------------------------------------------------------------
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat python3 make g++

WORKDIR /app
COPY package.json package-lock.json* ./

RUN if [ -f package-lock.json ]; then npm ci --ignore-scripts; else npm install --ignore-scripts; fi

# -----------------------------------------------------------------------------
# Stage 2: Builder (Prisma generate + Next.js build)
# -----------------------------------------------------------------------------
FROM node:20-alpine AS builder
# Prisma on Alpine needs OpenSSL
RUN apk add --no-cache openssl

WORKDIR /app

# Copy deps from previous stage
COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json* ./

# 1) Copy only Prisma files first for better layer caching
COPY src/prisma ./src/prisma

# 2) Generate Prisma Client (must run before next build; uses DATABASE_URL for schema validation)
ARG DATABASE_URL
ENV DATABASE_URL=${DATABASE_URL:-postgresql://user:pass@localhost:5432/db}
ENV NODE_ENV=production

RUN npx prisma generate --schema=./src/prisma/schema.prisma

# 3) Copy rest of source and build
COPY . .

ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_API_URL
ARG BASEPATH
# Defaults so auth callbacks, password reset, and API calls work when build args are not set (e.g. local docker build)
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL:-http://localhost:3000}
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL:-http://localhost:3000/api}
ENV BASEPATH=${BASEPATH:-}

RUN npm run build:icons
RUN npm run build

# -----------------------------------------------------------------------------
# Stage 3: Runner (minimal production image)
# -----------------------------------------------------------------------------
FROM node:20-alpine AS runner
RUN apk add --no-cache wget openssl

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Next.js standalone output
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Prisma: schema + migrations + generated client + CLI (for migrate deploy at runtime)
COPY --from=builder /app/src/prisma ./src/prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma
COPY --from=builder /app/package.json ./

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# Run DB migrations then start Next.js (use node to run Prisma CLI; .bin is not copied)
CMD ["sh", "-c", "node node_modules/prisma/build/index.js migrate deploy --schema=./src/prisma/schema.prisma && exec node server.js"]
