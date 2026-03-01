# 📋 Chuẩn Bị Phỏng Vấn - Full Stack Developer

## 🎯 Yêu cầu từ nhà tuyển dụng

| Kỹ năng | Mức độ |
|---------|--------|
| React / Next.js | Core |
| Node.js | Core |
| Phát triển API | Core |
| PostgreSQL | Core |
| Tư duy kiến trúc rõ ràng, code có cấu trúc | Mindset |

---

## 📚 1. REACT / NEXT.JS - Câu hỏi thường gặp

### Cơ bản
1. **React component lifecycle** là gì? Sự khác nhau giữa Class và Functional component?
2. **useState vs useReducer** - Khi nào dùng cái nào?
3. **useEffect** - Cleanup function hoạt động như thế nào? Dependency array?
4. **useMemo vs useCallback** - Tối ưu performance khi nào?
5. **Context API vs State Management** (Redux, Zustand) - Khi nào chọn gì?

### Nâng cao
6. **Server Components vs Client Components** trong Next.js App Router?
7. **SSR vs SSG vs ISR** - Giải thích và use case?
8. **Next.js App Router vs Pages Router** - Khác nhau gì?
9. **Data fetching** trong Next.js 14+: `fetch()` với caching, revalidation?
10. **Middleware** trong Next.js dùng để làm gì?

### Câu trả lời mẫu

**Q: SSR vs SSG vs ISR?**
```
- SSR (Server-Side Rendering): Render tại server mỗi request
  → Dùng cho trang cần data realtime (dashboard, profile)
  
- SSG (Static Site Generation): Build HTML tại build time
  → Dùng cho trang ít thay đổi (blog, docs, landing page)
  
- ISR (Incremental Static Regeneration): SSG + revalidate sau N giây
  → Dùng cho trang cần cập nhật định kỳ (product listing, news)
```

**Q: Server Components vs Client Components?**
```
Server Components (mặc định trong App Router):
- Render trên server, không gửi JS xuống client
- Có thể truy cập trực tiếp DB, file system
- KHÔNG dùng được useState, useEffect, event handlers

Client Components ('use client'):
- Render trên client (hydration)
- Dùng được hooks, event handlers
- Cần khi có interactivity
```

---

## 📚 2. NODE.JS - Câu hỏi thường gặp

### Cơ bản
1. **Event Loop** hoạt động như thế nào?
2. **Blocking vs Non-blocking I/O**?
3. **CommonJS vs ES Modules**?
4. **Stream** trong Node.js là gì? Các loại stream?
5. **Error handling** best practices?

### Nâng cao
6. **Cluster module** và **Worker Threads** - khác nhau?
7. **Memory leak** - Cách phát hiện và xử lý?
8. **Process.nextTick() vs setImmediate() vs setTimeout()**?
9. **Middleware pattern** trong Express/Fastify?
10. **Security**: Helmet, CORS, Rate Limiting, Input Validation?

### Câu trả lời mẫu

**Q: Event Loop hoạt động thế nào?**
```
Event Loop có 6 phases:
1. Timers        → setTimeout, setInterval callbacks
2. Pending       → I/O callbacks bị defer
3. Idle/Prepare  → Internal
4. Poll          → Nhận I/O events mới, thực thi I/O callbacks
5. Check         → setImmediate callbacks
6. Close         → close event callbacks (socket.on('close'))

Microtasks (Promise, process.nextTick) chạy GIỮA mỗi phase.
process.nextTick ưu tiên hơn Promise.
```

---

## 📚 3. PHÁT TRIỂN API - Câu hỏi thường gặp

### Thiết kế API
1. **RESTful API** conventions: HTTP methods, status codes, naming?
2. **API versioning** - Các chiến lược?
3. **Authentication**: JWT vs Session? OAuth2 flow?
4. **Authorization**: RBAC, ABAC?
5. **Pagination**: Cursor-based vs Offset-based?

### Nâng cao
6. **Rate limiting** - Tại sao và cách implement?
7. **API Documentation** - Swagger/OpenAPI?
8. **Error handling** - Chuẩn hóa error response?
9. **Validation** - Zod, Joi, class-validator?
10. **GraphQL vs REST** - Khi nào chọn gì?

### Câu trả lời mẫu

**Q: RESTful conventions?**
```
HTTP Methods:
  GET    /users      → Lấy danh sách
  GET    /users/:id  → Lấy chi tiết
  POST   /users      → Tạo mới
  PUT    /users/:id  → Cập nhật toàn bộ
  PATCH  /users/:id  → Cập nhật một phần
  DELETE /users/:id  → Xóa

Status Codes:
  200 OK, 201 Created, 204 No Content
  400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found
  500 Internal Server Error

Naming: danh từ số nhiều, lowercase, dùng hyphen
  ✅ /api/v1/blog-posts
  ❌ /api/v1/getBlogPosts
```

**Q: JWT vs Session-based Auth?**
```
JWT (Stateless):
  ✅ Scalable (không cần shared session store)
  ✅ Tốt cho microservices, mobile
  ❌ Không thể revoke ngay lập tức
  ❌ Token size lớn hơn session ID

Session (Stateful):
  ✅ Dễ revoke (xóa session trên server)
  ✅ Nhỏ gọn (chỉ session ID)
  ❌ Cần session store (Redis)
  ❌ Khó scale horizontally
```

---

## 📚 4. POSTGRESQL - Câu hỏi thường gặp

### Cơ bản
1. **SQL Joins**: INNER, LEFT, RIGHT, FULL, CROSS?
2. **Index** - Các loại index? Khi nào tạo index?
3. **Transaction & ACID**?
4. **Normalization** - 1NF, 2NF, 3NF?
5. **Primary Key vs Unique Key vs Foreign Key**?

### Nâng cao
6. **Query optimization** - EXPLAIN ANALYZE?
7. **Connection pooling** - Tại sao cần?
8. **Migration** - Quản lý schema changes?
9. **N+1 query problem** - Cách giải quyết?
10. **PostgreSQL specific**: JSONB, Array, CTE, Window Functions?

### Câu trả lời mẫu

**Q: N+1 Query Problem?**
```
Vấn đề:
  -- 1 query lấy danh sách users
  SELECT * FROM users;
  -- N queries lấy posts của từng user
  SELECT * FROM posts WHERE user_id = 1;
  SELECT * FROM posts WHERE user_id = 2;
  ... (N lần)

Giải pháp:
  -- Eager Loading (JOIN)
  SELECT u.*, p.* FROM users u
  LEFT JOIN posts p ON u.id = p.user_id;

  -- Hoặc batch loading
  SELECT * FROM posts WHERE user_id IN (1, 2, 3, ...);

  -- Trong ORM (Prisma):
  prisma.user.findMany({ include: { posts: true } })
```

**Q: Khi nào tạo Index?**
```
NÊN tạo index khi:
  - Cột thường xuyên dùng trong WHERE, JOIN, ORDER BY
  - Cột có cardinality cao (nhiều giá trị unique)
  - Bảng có nhiều records

KHÔNG NÊN khi:
  - Bảng nhỏ (< vài nghìn records)
  - Cột ít giá trị unique (boolean, status)
  - Bảng INSERT/UPDATE nhiều (index làm chậm write)

Loại index PostgreSQL:
  - B-tree (mặc định): =, <, >, BETWEEN
  - Hash: Chỉ =
  - GIN: JSONB, Full-text search, Array
  - GiST: Geometry, Range
```

---

## 📚 5. TƯ DUY KIẾN TRÚC & CODE CÓ CẤU TRÚC

### Nguyên tắc quan trọng
1. **SOLID Principles** - Đặc biệt Single Responsibility & Dependency Inversion
2. **Clean Architecture** - Separation of Concerns
3. **Design Patterns**: Repository, Service Layer, Factory, Strategy
4. **Project Structure** - Feature-based vs Layer-based

### Cấu trúc dự án mẫu (Khuyến nghị)
```
src/
├── modules/              # Feature-based modules
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.repository.ts
│   │   ├── auth.routes.ts
│   │   ├── auth.validation.ts
│   │   ├── auth.types.ts
│   │   └── __tests__/
│   └── users/
│       ├── users.controller.ts
│       ├── users.service.ts
│       ├── users.repository.ts
│       └── ...
├── shared/               # Shared utilities
│   ├── middleware/
│   ├── database/
│   ├── errors/
│   └── utils/
├── config/               # Configuration
└── app.ts                # Entry point
```

### Câu trả lời mẫu

**Q: Giải thích kiến trúc bạn thường dùng?**
```
Tôi thường áp dụng Layered Architecture kết hợp Module-based:

1. Controller Layer: Nhận request, validate input, trả response
2. Service Layer: Business logic, orchestration
3. Repository Layer: Data access, database queries

Mỗi module (auth, users, products...) có đầy đủ 3 layers.
Shared code (middleware, utils, errors) được tách riêng.

Lợi ích:
- Dễ test (mock từng layer)
- Dễ maintain (thay đổi DB không ảnh hưởng business logic)
- Dễ scale team (mỗi người/nhóm phụ trách module riêng)
```

---

## 🛠️ 6. DEMO PROJECT

Xem thư mục `demo-project/` - một ứng dụng Task Management đầy đủ:
- **Frontend**: Next.js 14 (App Router, Server Components)
- **Backend**: Node.js + Express
- **Database**: PostgreSQL + Prisma ORM
- **API**: RESTful with proper error handling

---

## 💡 7. CÂU HỎI BẠN NÊN HỎI NHÀ TUYỂN DỤNG

1. Team hiện tại có bao nhiêu người? Quy trình làm việc (Agile/Scrum)?
2. Tech stack hiện tại cụ thể? Có dùng TypeScript không?
3. Cơ sở hạ tầng: Cloud nào? CI/CD pipeline?
4. Code review process? Testing requirements?
5. Sản phẩm đang ở giai đoạn nào? (MVP, growth, mature)
6. Có cơ hội contribute vào architectural decisions không?

---

## 🎯 8. CHECKLIST TRƯỚC PHỎNG VẤN

- [ ] Review lại tất cả câu hỏi trên
- [ ] Chạy thử demo project
- [ ] Chuẩn bị 2-3 project cá nhân để showcase
- [ ] Chuẩn bị câu chuyện về challenges đã gặp và cách giải quyết
- [ ] Chuẩn bị giải thích decision-making process khi chọn tech stack
- [ ] Review lại Git workflow (branching strategy, PR process)
- [ ] Ôn lại TypeScript: Generics, Utility Types, Type Guards
