# 🛒 فروشگاه‌ساز SaaS Demo

یک دموی کامل و کاربرپسند از یک پلتفرم فروشگاه‌ساز (Shop Builder) با قابلیت Multi-Store.

## ✨ ویژگی‌ها

### کاربر نهایی (Customer)
- 🏪 مشاهده فروشگاه‌های مختلف
- 📦 لیست و جزئیات محصولات
- 🛒 سبد خرید
- 📝 ثبت سفارش
- 💳 پرداخت فیک (Mock)
- 📋 پیگیری سفارش

### پنل فروشنده (Seller Panel)
- 📊 داشبورد با آمار فروش
- 📦 مدیریت محصولات (CRUD)
- 📋 مدیریت سفارشات
- ⚙️ تنظیمات فروشگاه
- 🎨 شخصی‌سازی تم و رنگ
- 📖 صفحه راهنما

### قابلیت‌های فنی
- 🌓 Dark/Light Theme
- 📱 Responsive (Mobile First)
- 🔄 RTL کامل (فارسی)
- 🔐 JWT Authentication
- 🏗️ Multi-Store Architecture

---

## 🚀 راه‌اندازی

### پیش‌نیازها
- Node.js 18+
- PostgreSQL
- npm یا yarn

### 1. کلون پروژه
```bash
cd Y:\pr-web\demo\pr5
```

### 2. راه‌اندازی Backend

```bash
cd backend
npm install
```

فایل `.env` را ویرایش کنید:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/shopbuilder?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
```

ایجاد دیتابیس و اجرای migration:
```bash
npx prisma migrate dev --name init
npx prisma generate
```

Seed کردن داده‌های تستی:
```bash
npm run prisma:seed
```

اجرای سرور:
```bash
npm run start:dev
```

سرور در `http://localhost:3001` اجرا می‌شود.

### 3. راه‌اندازی Frontend

```bash
cd frontend
npm install
npm run dev
```

فرانت‌اند در `http://localhost:3000` اجرا می‌شود.

---

## 📋 اطلاعات ورود تستی

| ایمیل | رمز عبور | فروشگاه |
|-------|----------|---------|
| ali@test.com | 123456 | digikala-mini |
| maryam@test.com | 123456 | nila-fashion |

---

## 🔗 API Endpoints

### Auth
- `POST /api/v1/auth/register` - ثبت‌نام
- `POST /api/v1/auth/login` - ورود
- `GET /api/v1/auth/me` - پروفایل کاربر

### Stores
- `POST /api/v1/stores` - ایجاد فروشگاه
- `GET /api/v1/stores/my-stores` - فروشگاه‌های من
- `GET /api/v1/stores/:slug` - دریافت فروشگاه
- `GET /api/v1/stores/:id/stats` - آمار فروشگاه
- `PUT /api/v1/stores/:id` - ویرایش فروشگاه

### Products
- `POST /api/v1/products` - ایجاد محصول
- `GET /api/v1/products?store=slug` - محصولات فروشگاه
- `GET /api/v1/products/:id` - جزئیات محصول
- `PUT /api/v1/products/:id` - ویرایش محصول
- `DELETE /api/v1/products/:id` - حذف محصول

### Orders
- `POST /api/v1/orders` - ثبت سفارش
- `GET /api/v1/orders?store=slug` - سفارشات فروشگاه
- `GET /api/v1/orders/:id` - جزئیات سفارش
- `PATCH /api/v1/orders/:id/status` - تغییر وضعیت
- `POST /api/v1/orders/:id/pay` - پرداخت فیک

---

## 📁 ساختار پروژه

### Backend (NestJS)
```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── stores/
│   │   ├── products/
│   │   └── orders/
│   ├── common/
│   │   ├── guards/
│   │   └── decorators/
│   ├── prisma/
│   └── main.ts
└── prisma/
    ├── schema.prisma
    └── seed.ts
```

### Frontend (Next.js)
```
frontend/
├── app/
│   ├── page.tsx (صفحه اصلی)
│   ├── auth/
│   │   ├── login/
│   │   └── register/
│   ├── store/[slug]/
│   │   ├── page.tsx (فروشگاه)
│   │   ├── product/[id]/
│   │   ├── cart/
│   │   └── order/[id]/
│   └── panel/
│       ├── page.tsx (داشبورد)
│       ├── products/
│       ├── orders/
│       ├── settings/
│       └── guide/
├── components/
│   ├── ui/
│   └── providers/
├── stores/
├── lib/
└── ...
```

---

## 🎨 تکنولوژی‌ها

### Backend
- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT Authentication
- class-validator

### Frontend
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- Zustand
- Axios
- Lucide Icons

---

## 📝 نکات توسعه

- کد تمیز و قابل توسعه
- بدون Over-engineering
- RTL کامل
- Responsive Design
- Dark/Light Theme
- تمام پیام‌ها فارسی

---

## 📄 لایسنس

MIT License

---

ساخته شده با ❤️ برای دمو فروشگاه‌ساز SaaS
