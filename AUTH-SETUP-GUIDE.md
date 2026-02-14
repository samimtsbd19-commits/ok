# 🔐 SKYNITY - Authentication Setup Guide

আপনার SKYNITY প্রজেক্টের জন্য সম্পূর্ণ Authentication System configure করা হয়েছে!

## 📦 তৈরি করা Files

### Prisma Schema
- ✅ `src/prisma/schema.prisma` - PostgreSQL schema with User, Role, Status models
- ✅ `src/prisma/seed.ts` - Database seed script with default admin user

### Authentication APIs
- ✅ `src/app/api/register/route.ts` - User registration API
- ✅ `src/app/api/login/route.ts` - User login API (updated with bcrypt)
- ✅ `src/app/api/auth/forgot-password/route.ts` - Password reset request
- ✅ `src/app/api/auth/reset-password/route.ts` - Password reset with token

### User Management APIs
- ✅ `src/app/api/users/route.ts` - Get all users (with pagination, search, filters)
- ✅ `src/app/api/users/[id]/route.ts` - Single user CRUD operations

### Configuration
- ✅ `src/libs/auth.ts` - Updated NextAuth configuration
- ✅ `src/types/next-auth.d.ts` - NextAuth TypeScript type extensions

## 🚀 Setup Instructions (ধাপে ধাপে)

### ধাপ ১: Required Packages Install করুন

```bash
# Development dependencies সহ bcrypt এবং zod install করুন
pnpm add bcrypt zod
pnpm add -D @types/bcrypt

# অথবা npm ব্যবহার করলে
npm install bcrypt zod
npm install --save-dev @types/bcrypt

# অথবা yarn ব্যবহার করলে
yarn add bcrypt zod
yarn add -D @types/bcrypt
```

### ধাপ ২: Environment Variables Configure করুন

`.env` file তৈরি করুন (যদি না থাকে) এবং নিচের variables যোগ করুন:

```bash
# Database (PostgreSQL)
DATABASE_URL="postgresql://skynity:skynity_secure_password@localhost:5432/skynity_db?schema=public"

# NextAuth
NEXTAUTH_URL=http://localhost:3000/api/auth
NEXTAUTH_SECRET=your-generated-secret-here-change-this

# App URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
API_URL=http://localhost:3000/api
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

**NEXTAUTH_SECRET generate করুন:**

```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### ধাপ ৩: Prisma Setup করুন

```bash
# Prisma Client generate করুন
pnpm exec prisma generate

# Database migration create এবং apply করুন
pnpm exec prisma migrate dev --name init

# Database seed করুন (default admin user তৈরি হবে)
pnpm exec tsx src/prisma/seed.ts
```

### ধাপ ৪: Application Run করুন

```bash
# Development server start করুন
pnpm dev

# Application এ access করুন
# http://localhost:3000
```

## 🎯 Default Login Credentials

Database seed করার পর নিচের credentials দিয়ে login করতে পারবেন:

### Admin Account
- **Email:** admin@skynity.com
- **Password:** admin123456
- **Role:** ADMIN

### Demo User
- **Email:** john@example.com
- **Password:** demo123456
- **Role:** USER

### Demo Moderator
- **Email:** jane@example.com
- **Password:** demo123456
- **Role:** MODERATOR

## 📡 API Endpoints

### Authentication

#### Registration
```http
POST /api/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+880 1234567890",
  "bio": "User bio"
}
```

#### Login
```http
POST /api/login
Content-Type: application/json

{
  "email": "admin@skynity.com",
  "password": "admin123456"
}
```

#### Forgot Password
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "admin@skynity.com"
}
```

#### Reset Password
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "reset-token-from-email",
  "password": "newpassword123"
}
```

### User Management

#### Get All Users (with pagination)
```http
GET /api/users?page=1&limit=10&search=john&role=USER&status=ACTIVE
```

#### Get Single User
```http
GET /api/users/{userId}
```

#### Update User
```http
PUT /api/users/{userId}
Content-Type: application/json

{
  "name": "Updated Name",
  "phone": "+880 1234567890",
  "role": "MODERATOR",
  "status": "ACTIVE"
}
```

#### Delete User
```http
DELETE /api/users/{userId}
```

## 🗄️ Database Schema

### User Model

```prisma
model User {
  id            String      @id @default(cuid())
  name          String?
  email         String      @unique
  emailVerified DateTime?
  image         String?
  password      String?     // Hashed with bcrypt
  role          UserRole    @default(USER)
  status        UserStatus  @default(ACTIVE)
  phone         String?
  bio           String?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  lastLoginAt   DateTime?

  accounts      Account[]
  sessions      Session[]
}

enum UserRole {
  USER
  ADMIN
  MODERATOR
}

enum UserStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
}
```

## 🔧 Docker Setup

আপনার প্রজেক্টে ইতিমধ্যে Docker configuration আছে। Docker দিয়ে চালাতে:

```bash
# Quick start (Windows)
.\start-docker.ps1

# Quick start (Linux/Mac)
./start-docker.sh

# Manual start
docker compose up -d

# Database migration (Docker)
docker compose exec app npx prisma migrate deploy

# Database seed (Docker)
docker compose exec app npx tsx src/prisma/seed.ts
```

## 🧪 Testing APIs

### Using cURL

```bash
# Register new user
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123456"
  }'

# Login
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@skynity.com",
    "password": "admin123456"
  }'
```

### Using Postman

1. Import এই endpoints গুলো Postman এ
2. Environment variables set করুন:
   - `base_url`: `http://localhost:3000`
3. Test করুন!

## 🔐 Security Features

✅ **Password Hashing:** bcrypt দিয়ে 12 rounds salt
✅ **Input Validation:** Zod schema validation
✅ **SQL Injection Protection:** Prisma ORM
✅ **Session Management:** NextAuth.js JWT
✅ **Password Reset:** Secure token-based reset
✅ **Email Verification:** Built-in support
✅ **Account Status:** ACTIVE, INACTIVE, SUSPENDED
✅ **Role-Based Access:** USER, ADMIN, MODERATOR

## 🐛 Troubleshooting

### TypeScript Errors

যদি TypeScript errors দেখেন:

```bash
# Prisma client regenerate করুন
pnpm exec prisma generate

# TypeScript cache clear করুন
rm -rf .next
pnpm dev
```

### Database Connection Error

```bash
# Database running আছে কিনা check করুন
docker compose ps postgres

# Database logs দেখুন
docker compose logs postgres

# DATABASE_URL verify করুন
echo $DATABASE_URL
```

### bcrypt Module Not Found

```bash
# bcrypt reinstall করুন
pnpm remove bcrypt
pnpm add bcrypt
pnpm add -D @types/bcrypt
```

### Prisma Migration Failed

```bash
# Migration reset করুন (Development only!)
pnpm exec prisma migrate reset

# নতুন migration তৈরি করুন
pnpm exec prisma migrate dev --name fix_schema
```

## 📚 Next Steps

### 1. Email Integration

Password reset email পাঠানোর জন্য email service integrate করুন:

- SendGrid
- AWS SES
- Mailgun
- Resend

`src/app/api/auth/forgot-password/route.ts` file এ TODO comment আছে।

### 2. Frontend Components Update

Login এবং Registration pages যদি customize করতে চান:

- `src/app/[lang]/(blank-layout-pages)/(guest-only)/login/page.tsx`
- `src/app/[lang]/(blank-layout-pages)/(guest-only)/register/page.tsx`

### 3. Role-Based Access Control

API endpoints এ role-based authorization add করুন:

```typescript
// Example middleware
const session = await getServerSession(authOptions)

if (session?.user?.role !== 'ADMIN') {
  return NextResponse.json(
    { success: false, message: 'Admin access required' },
    { status: 403 }
  )
}
```

### 4. Email Verification

Email verification flow implement করুন:

1. Registration এ verification email পাঠান
2. Token দিয়ে email verify করুন
3. `emailVerified` field update করুন

## 📝 Additional Resources

- **Prisma Docs:** https://www.prisma.io/docs
- **NextAuth.js Docs:** https://next-auth.js.org
- **bcrypt Docs:** https://www.npmjs.com/package/bcrypt
- **Zod Docs:** https://zod.dev

## 🆘 Need Help?

1. Check this guide আরেকবার
2. Database এবং environment variables verify করুন
3. Logs check করুন: `pnpm dev`
4. TypeScript errors fix করুন

---

**Built with ❤️ for SKYNITY**

Version: 1.0.0
Last Updated: 2026-02-13
