# SKYNITY – বিল্ড ও ডিপ্লয় গাইড

প্রজেক্ট বিল্ড এবং ডিপ্লয় করার তিনটি উপায় নিচে দেওয়া হলো।

---

## ১. লোকাল বিল্ড (কম্পিউটারে চালাতে)

প্রথমে `.env` ফাইল তৈরি করুন (`.env.example` কপি করে ভ্যালু পূরণ করুন), তারপর:

```bash
# ডিপেন্ডেন্সি ইন্সটল
npm install

# প্রিজমা ক্লায়েন্ট জেনারেট (postinstall এও চলে)
npx prisma generate --schema=./src/prisma/schema.prisma

# প্রোডাকশন বিল্ড
npm run build

# স্টার্ট (পোর্ট 3000)
npm start
```

ব্রাউজারে: `http://localhost:3000`

---

## ২. Docker দিয়ে বিল্ড ও রান

Docker ইন্সটল থাকলে একই প্রজেক্ট Docker ইমেজ বানিয়ে চালাতে পারবেন।

### একবার করা

- প্রজেক্ট রুটে `.env` থাকতে হবে (অন্তত `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`)।

### কমান্ড

```bash
# ডকার ইমেজ বিল্ড (প্রজেক্ট রুট থেকে)
npm run docker:build

# অথবা সরাসরি
docker build -t skynity-admin .
```

### কনটেইনার চালানো

```bash
# .env ফাইল দিয়ে
npm run docker:run

# অথবা env ভেরিয়েবল দিয়ে
docker run -p 3000:3000 --env-file .env skynity-admin
```

অথবা একক ভেরিয়েবল দিয়ে:

```bash
docker run -p 3000:3000 ^
  -e DATABASE_URL="postgresql://user:pass@host:5432/db?schema=public" ^
  -e NEXTAUTH_URL="http://localhost:3000" ^
  -e NEXTAUTH_SECRET="your-secret-min-32-chars" ^
  skynity-admin
```

স্টার্টআপে অটোভাবে `prisma migrate deploy` চলে, তারপর অ্যাপ।  
হেলথ চেক: `http://localhost:3000/api/health`

---

## ৩. Dokploy এ ডিপ্লয়

### ধাপ ১: প্রজেক্ট যোগ করুন

1. Dokploy ড্যাশবোর্ডে **Projects** → নতুন প্রজেক্ট বা থাকলে সেই প্রজেক্ট।
2. **Application** (বা **Service**) যোগ করুন।
3. সোর্স হিসেবে **Git repository** কানেক্ট করুন (এই রিপো)।
4. **Build Type:** Dockerfile সিলেক্ট করুন।
5. **Dockerfile path:** `Dockerfile` (রুটে থাকলে খালি বা `./Dockerfile`)।

### ধাপ ২: Environment ভেরিয়েবল

অ্যাপের **Environment** ট্যাবে নিচের ভেরিয়েবল দিন:

| Variable          | উদাহরণ / নোট |
|-------------------|----------------|
| `DATABASE_URL`    | PostgreSQL সেবার Internal Connection URL + `?schema=public` |
| `NEXTAUTH_URL`    | অ্যাপের পুরো URL, যেমন `https://admin.skynity.cloud` |
| `NEXTAUTH_SECRET` | মিনিমাম ৩২ ক্যারেক্টার সিকিউর র্যান্ডম স্ট্রিং |
| `NODE_ENV`        | `production` |

PostgreSQL-এর User, Password, Internal Host, Port, Database নাম Dokploy-এর DB সেবার **Environment** পেজে পাবেন; সেগুলো দিয়ে URL বানাবেন।

### ধাপ ৩: বিল্ড ও ডিপ্লয়

1. **Deploy** বাটনে ক্লিক করুন।
2. Dokploy রিপো থেকে কোড নিয়ে Dockerfile দিয়ে বিল্ড করবে।
3. বিল্ড সফল হলে কনটেইনার চালু হবে; স্টার্টআপে `prisma migrate deploy` অটো রান হয়।

### ধাপ ৪: চেক

- অ্যাপের URL এ গিয়ে সাইট লোড হয় কিনা দেখুন।
- হেলথ: `https://your-domain/api/health` – এখানে `200` ও `"status":"ok"` আসা উচিত।

---

## সংক্ষেপে কমান্ড

| কাজ              | কমান্ড |
|------------------|--------|
| লোকাল বিল্ড     | `npm run build` |
| লোকাল স্টার্ট   | `npm start` |
| ডকার বিল্ড      | `npm run docker:build` বা `docker build -t skynity-admin .` |
| ডকার রান        | `npm run docker:run` বা `docker run -p 3000:3000 --env-file .env skynity-admin` |
| মাইগ্রেশন (প্রোড) | `npm run migrate:deploy` (লোকাল/CI; ডকারে অটো চলে) |

ডিপ্লয় চেকলিস্টের জন্য `DEPLOYMENT_CHECKLIST.md` দেখুন।

---

## ৪. GitHub এ পুশ ও Dokploy এ কানেক্ট

### GitHub রিপোতে ফ্রেশ পুশ

রিপো: **https://github.com/samimtsbd19-commits/Dokplay_vps.git**

```powershell
cd "c:\Users\samim\Downloads\New folder\Skynity_Admin_Management"
git remote -v
# নতুন রিমোট দিতে চাইলে: git remote remove origin
git remote add origin https://github.com/samimtsbd19-commits/Dokplay_vps.git
git add .
git commit -m "Dokploy-ready: Dockerfile, Prisma, health, env"
git branch -M main
git push -u origin main
```

### Dokploy এ কানেক্ট

1. Dokploy → Projects → Application যোগ করুন।
2. Source: **Git** → Repository: `https://github.com/samimtsbd19-commits/Dokplay_vps.git` → Branch: `main`।
3. Build Type: **Dockerfile** → Path: `Dockerfile`।
4. Environment-এ দিন: `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `NODE_ENV=production`।
5. Deploy চাপুন।

### পুশ হয় / হয় না

- **পুশ হয়:** Dockerfile, package.json, package-lock.json, src/, prisma schema ও migrations, .env.example। ডকপ্লয় বিল্ডে সমস্যা হবে না।
- **পুশ হয় না:** node_modules, .next, .env (.gitignore)। ঠিক আছে।
