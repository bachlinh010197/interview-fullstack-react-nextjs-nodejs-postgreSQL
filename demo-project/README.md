# 🚀 Task Management - Demo Project

Dự án demo cho phỏng vấn Full Stack Developer, thể hiện đầy đủ các kỹ năng:
- **React / Next.js 14** (App Router, Server Components)
- **Node.js / Express** (TypeScript)
- **RESTful API** (Zod validation, error handling)
- **PostgreSQL** (Prisma ORM)
- **Clean Architecture** (Controller → Service → Repository)

## 📁 Cấu trúc

```
demo-project/
├── frontend/          # Next.js 14 App Router
│   └── src/
│       ├── app/       # Server Components (pages)
│       ├── components/# Client Components
│       ├── lib/       # API client
│       └── types/     # TypeScript types
├── backend/           # Node.js + Express
│   ├── prisma/        # Database schema
│   └── src/
│       ├── modules/   # Feature modules (tasks)
│       │   └── tasks/
│       │       ├── tasks.controller.ts  # HTTP layer
│       │       ├── tasks.service.ts     # Business logic
│       │       ├── tasks.repository.ts  # Data access
│       │       ├── tasks.validation.ts  # Zod schemas
│       │       └── tasks.routes.ts      # Express router
│       ├── shared/    # Middleware, errors, DB
│       └── config/    # Environment config
```

## 🛠️ Setup

### 1. PostgreSQL
```bash
# Tạo database
createdb task_management
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Sửa DATABASE_URL trong .env
npm install
npx prisma migrate dev --name init
npm run dev    # → http://localhost:3001
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev    # → http://localhost:3000
```

## 📡 API Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|--------|
| GET | /api/tasks | Danh sách tasks (filter, pagination) |
| GET | /api/tasks/:id | Chi tiết task |
| POST | /api/tasks | Tạo task mới |
| PATCH | /api/tasks/:id | Cập nhật task |
| DELETE | /api/tasks/:id | Xóa task |

## 🏗️ Điểm nổi bật (để nói trong phỏng vấn)

1. **Server vs Client Components**: Pages dùng Server Components để fetch data, components interactive dùng 'use client'
2. **3-Layer Architecture**: Tách biệt HTTP handling, business logic, data access
3. **Validation**: Zod schemas validate input ở API layer
4. **Error Handling**: Custom AppError class + centralized error middleware
5. **Type Safety**: TypeScript end-to-end, shared types
6. **Database**: Prisma ORM với migration, proper indexing
