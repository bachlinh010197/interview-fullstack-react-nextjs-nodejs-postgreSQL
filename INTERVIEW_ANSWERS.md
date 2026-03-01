# 📝 CÂU TRẢ LỜI CHI TIẾT - Full Stack Developer Interview

---

# PHẦN 1: REACT / NEXT.JS

---

## Câu 1: React component lifecycle là gì? Sự khác nhau giữa Class và Functional component?

### Component Lifecycle (Vòng đời component)

Mỗi React component trải qua 3 giai đoạn:

**1. Mounting (Khởi tạo & gắn vào DOM)**
```
Class:        constructor() → render() → componentDidMount()
Functional:   Chạy function body → useEffect(() => {}, [])
```

**2. Updating (Cập nhật khi state/props thay đổi)**
```
Class:        shouldComponentUpdate() → render() → componentDidUpdate()
Functional:   Chạy lại function body → useEffect(() => {}, [deps])
```

**3. Unmounting (Gỡ khỏi DOM)**
```
Class:        componentWillUnmount()
Functional:   useEffect cleanup: return () => { cleanup }
```

### So sánh Class vs Functional Component

| Tiêu chí | Class Component | Functional Component |
|-----------|----------------|---------------------|
| Cú pháp | `class App extends React.Component` | `function App()` hoặc `const App = () => {}` |
| State | `this.state` + `this.setState()` | `useState()` hook |
| Lifecycle | Lifecycle methods riêng biệt | `useEffect()` thay thế tất cả |
| Performance | Nặng hơn (tạo instance) | Nhẹ hơn (chỉ là function) |
| Logic reuse | HOC, Render Props (phức tạp) | Custom Hooks (đơn giản) |
| `this` keyword | Cần bind hoặc arrow function | Không cần `this` |
| Hiện tại | Legacy, ít dùng | **Chuẩn hiện tại (recommended)** |

### Ví dụ so sánh

```tsx
// ❌ Class Component (legacy)
class Counter extends React.Component {
  state = { count: 0 };

  componentDidMount() {
    document.title = `Count: ${this.state.count}`;
  }

  componentDidUpdate() {
    document.title = `Count: ${this.state.count}`;
  }

  render() {
    return (
      <button onClick={() => this.setState({ count: this.state.count + 1 })}>
        {this.state.count}
      </button>
    );
  }
}

// ✅ Functional Component (modern)
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = `Count: ${count}`;
  }, [count]);

  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

**Kết luận**: Functional Component + Hooks là chuẩn hiện tại. Class Component chỉ còn trong legacy code. React team khuyến nghị dùng Functional Component cho tất cả project mới.

---

## Câu 2: useState vs useReducer - Khi nào dùng cái nào?

### useState - State đơn giản

```tsx
const [count, setCount] = useState(0);
const [name, setName] = useState('');
const [isOpen, setIsOpen] = useState(false);
```

### useReducer - State phức tạp, nhiều action

```tsx
type State = {
  items: Item[];
  loading: boolean;
  error: string | null;
  filter: string;
};

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: Item[] }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'SET_FILTER'; payload: string }
  | { type: 'DELETE_ITEM'; payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, items: action.payload };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'SET_FILTER':
      return { ...state, filter: action.payload };
    case 'DELETE_ITEM':
      return { ...state, items: state.items.filter(i => i.id !== action.payload) };
    default:
      return state;
  }
}

const [state, dispatch] = useReducer(reducer, initialState);
dispatch({ type: 'FETCH_START' });
```

### Khi nào dùng cái nào?

| Dùng `useState` khi | Dùng `useReducer` khi |
|---------------------|----------------------|
| State đơn giản (string, number, boolean) | State là object phức tạp |
| 1-2 state values | Nhiều state liên quan đến nhau |
| Logic update đơn giản | Nhiều cách update khác nhau (actions) |
| Không cần trace state changes | Cần debug/trace (action log) |
| Component nhỏ | Component phức tạp (form, dashboard) |

**Quy tắc ngón tay cái**: Nếu bạn có ≥3 `useState` liên quan đến nhau → chuyển sang `useReducer`.

---

## Câu 3: useEffect - Cleanup function hoạt động như thế nào? Dependency array?

### Dependency Array - 3 trường hợp

```tsx
// 1. Không có dependency array → chạy SAU MỖI LẦN render
useEffect(() => {
  console.log('Chạy mỗi lần render');
});

// 2. Array rỗng [] → chạy MỘT LẦN sau mount
useEffect(() => {
  console.log('Chạy 1 lần duy nhất (componentDidMount)');
}, []);

// 3. Có dependencies → chạy khi dependency thay đổi
useEffect(() => {
  console.log(`userId thay đổi: ${userId}`);
  fetchUser(userId);
}, [userId]);
```

### Cleanup Function - Dọn dẹp side effects

```tsx
useEffect(() => {
  // 1. Setup: Đăng ký subscription
  const subscription = api.subscribe(userId, (data) => {
    setMessages(data);
  });

  // 2. Cleanup: Hủy subscription (chạy TRƯỚC khi effect chạy lại hoặc unmount)
  return () => {
    subscription.unsubscribe();
  };
}, [userId]);
```

**Thứ tự thực thi khi `userId` thay đổi từ 1 → 2:**
```
1. Cleanup của effect cũ (userId = 1) → unsubscribe user 1
2. Chạy effect mới (userId = 2) → subscribe user 2
```

### Các use case cần cleanup

```tsx
// Event listener
useEffect(() => {
  const handleResize = () => setWidth(window.innerWidth);
  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}, []);

// Timer
useEffect(() => {
  const intervalId = setInterval(() => tick(), 1000);
  return () => clearInterval(intervalId);
}, []);

// AbortController cho fetch
useEffect(() => {
  const controller = new AbortController();
  fetch(`/api/users/${id}`, { signal: controller.signal })
    .then(res => res.json())
    .then(setUser)
    .catch(err => {
      if (err.name !== 'AbortError') setError(err);
    });
  return () => controller.abort();
}, [id]);
```

---

## Câu 4: useMemo vs useCallback - Tối ưu performance khi nào?

### useMemo - Cache giá trị tính toán

```tsx
// Không có useMemo: filterItems() chạy lại MỖI LẦN render
const filteredItems = filterItems(items, query); // ❌ expensive mỗi render

// Có useMemo: chỉ tính lại khi items hoặc query thay đổi
const filteredItems = useMemo(
  () => filterItems(items, query),  // ✅ cached
  [items, query]
);
```

### useCallback - Cache function reference

```tsx
// Không có useCallback: handleClick tạo mới mỗi render
// → ChildComponent re-render không cần thiết
const handleClick = (id: string) => { deleteItem(id); }; // ❌

// Có useCallback: giữ nguyên reference
const handleClick = useCallback(
  (id: string) => { deleteItem(id); },  // ✅ stable reference
  [deleteItem]
);

// Hữu ích khi truyền xuống React.memo component
const MemoChild = React.memo(ChildComponent);
<MemoChild onClick={handleClick} />  // Không re-render nếu handleClick stable
```

### So sánh nhanh

| | useMemo | useCallback |
|--|---------|-------------|
| Cache | **Giá trị** (kết quả tính toán) | **Function** (reference) |
| Return | `useMemo(() => value, [deps])` | `useCallback(fn, [deps])` |
| Tương đương | `useCallback(fn, deps)` = `useMemo(() => fn, deps)` | — |

### ⚠️ Khi nào KHÔNG cần dùng

```tsx
// ❌ KHÔNG cần: phép tính đơn giản
const fullName = useMemo(() => `${first} ${last}`, [first, last]); // quá thừa

// ❌ KHÔNG cần: function không truyền xuống memo component
const handleClick = useCallback(() => setOpen(true), []); // vô nghĩa nếu child không memo

// ✅ CẦN dùng khi:
// 1. Tính toán nặng (sort/filter array lớn, complex computation)
// 2. Tránh re-render child component đã wrap React.memo
// 3. Dependency của useEffect (tránh infinite loop)
```

**Nguyên tắc**: Đo trước, tối ưu sau. Đừng premature optimize.

---

## Câu 5: Context API vs State Management (Redux, Zustand) - Khi nào chọn gì?

### Context API

```tsx
// 1. Tạo context
const ThemeContext = createContext<ThemeContextType | null>(null);

// 2. Provider
function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const value = useMemo(() => ({ theme, setTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// 3. Custom hook
function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
```

### Zustand (nhẹ, đơn giản)

```tsx
import { create } from 'zustand';

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  total: () => number;
}

const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  removeItem: (id) => set((state) => ({ items: state.items.filter(i => i.id !== id) })),
  total: () => get().items.reduce((sum, item) => sum + item.price, 0),
}));

// Sử dụng - chỉ re-render khi items thay đổi
const items = useCartStore((state) => state.items);
```

### So sánh & Khi nào chọn gì

| Tiêu chí | Context API | Zustand | Redux Toolkit |
|-----------|------------|---------|---------------|
| Độ phức tạp | Thấp | Thấp | Trung bình |
| Bundle size | 0 (built-in) | ~1KB | ~11KB |
| Performance | ⚠️ Re-render toàn bộ consumer | ✅ Selector-based | ✅ Selector-based |
| DevTools | Không | Có | Có (mạnh) |
| Middleware | Không | Có | Có (thunk, saga) |
| Use case | Theme, locale, auth state | Phần lớn app | App lớn, phức tạp |

**Chọn Context API khi**: State ít thay đổi (theme, locale, auth user), prop drilling vài cấp.

**Chọn Zustand khi**: State thay đổi thường xuyên, cần performance, app vừa và nhỏ. **→ Khuyến nghị cho hầu hết dự án.**

**Chọn Redux khi**: App enterprise rất lớn, cần strict patterns, team đã quen Redux.

---

## Câu 6: Server Components vs Client Components trong Next.js App Router?

### Server Components (Mặc định)

```tsx
// app/users/page.tsx — KHÔNG có 'use client' → Server Component
import { prisma } from '@/lib/prisma';

export default async function UsersPage() {
  // ✅ Truy cập DB trực tiếp trên server
  const users = await prisma.user.findMany();

  // ✅ Dùng biến môi trường server
  const apiKey = process.env.SECRET_API_KEY;

  // ✅ Code này KHÔNG được gửi xuống client (bảo mật, nhẹ bundle)
  return (
    <div>
      <h1>Users ({users.length})</h1>
      <ul>
        {users.map(u => <li key={u.id}>{u.name}</li>)}
      </ul>
      {/* Client component lồng bên trong */}
      <SearchFilter />
    </div>
  );
}
```

### Client Components

```tsx
// components/SearchFilter.tsx
'use client'; // ← BẮT BUỘC khai báo

import { useState } from 'react';

export default function SearchFilter() {
  // ✅ Dùng được hooks
  const [query, setQuery] = useState('');

  // ✅ Dùng được event handlers
  return (
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search..."
    />
  );
}
```

### So sánh chi tiết

| Khả năng | Server Component | Client Component |
|----------|-----------------|-----------------|
| `useState`, `useEffect` | ❌ | ✅ |
| Event handlers (onClick, onChange) | ❌ | ✅ |
| Browser APIs (localStorage, window) | ❌ | ✅ |
| Truy cập DB, file system | ✅ | ❌ |
| `async/await` trong component | ✅ | ❌ |
| Biến môi trường private | ✅ | ❌ (chỉ NEXT_PUBLIC_) |
| Gửi JS xuống client | ❌ (zero JS) | ✅ |
| SEO | ✅ (HTML sẵn) | ⚠️ (cần hydration) |

### Pattern: Server Component bọc Client Component

```tsx
// ✅ Best Practice: Fetch data ở Server, truyền xuống Client
// app/dashboard/page.tsx (Server)
export default async function DashboardPage() {
  const stats = await getStats(); // server-side fetch
  return <DashboardChart data={stats} />; // truyền data xuống client
}

// components/DashboardChart.tsx (Client)
'use client';
export default function DashboardChart({ data }: { data: Stats }) {
  // Interactive chart với data đã có sẵn
  return <Chart data={data} />;
}
```

---

## Câu 7: SSR vs SSG vs ISR - Giải thích và use case?

### SSR (Server-Side Rendering)

```tsx
// Next.js App Router: dùng dynamic rendering
// app/dashboard/page.tsx

export const dynamic = 'force-dynamic'; // Hoặc dùng cookies(), headers()

export default async function Dashboard() {
  // Fetch MỖI REQUEST → luôn có data mới nhất
  const data = await fetch('https://api.example.com/stats', {
    cache: 'no-store',  // ← không cache
  });
  return <DashboardView data={data} />;
}
```

**Use case**: Dashboard, trang profile, giỏ hàng, trang cần auth — data thay đổi theo user/request.

### SSG (Static Site Generation)

```tsx
// app/blog/[slug]/page.tsx

// Tạo danh sách static paths tại build time
export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map(post => ({ slug: post.slug }));
}

export default async function BlogPost({ params }: { params: { slug: string } }) {
  // Fetch TẠI BUILD TIME → HTML tĩnh
  const post = await getPost(params.slug);
  return <article>{post.content}</article>;
}
```

**Use case**: Blog, docs, landing page, marketing pages — content ít thay đổi.

### ISR (Incremental Static Regeneration)

```tsx
// app/products/page.tsx

export const revalidate = 60; // Revalidate mỗi 60 giây

export default async function ProductsPage() {
  // Static nhưng TỰ ĐỘNG cập nhật sau 60s
  const products = await fetch('https://api.example.com/products', {
    next: { revalidate: 60 },
  });
  return <ProductList products={products} />;
}
```

**Use case**: Product listing, news feed, trang category — cần cập nhật nhưng không realtime.

### So sánh tổng hợp

| | SSR | SSG | ISR |
|--|-----|-----|-----|
| Khi nào render | Mỗi request | Build time | Build time + revalidate |
| Tốc độ | Chậm nhất | Nhanh nhất (CDN) | Nhanh (CDN + refresh) |
| Data freshness | Realtime | Stale (đến build mới) | Gần realtime |
| Server load | Cao | Không | Thấp |
| TTFB | Cao | Rất thấp | Rất thấp |

---

## Câu 8: Next.js App Router vs Pages Router - Khác nhau gì?

| Tiêu chí | Pages Router (`/pages`) | App Router (`/app`) |
|----------|------------------------|-------------------|
| Ra mắt | Next.js 1+ | Next.js 13+ (stable 14) |
| File convention | `pages/about.tsx` | `app/about/page.tsx` |
| Layout | `_app.tsx`, `_document.tsx` | `layout.tsx` (nested) |
| Data fetching | `getServerSideProps`, `getStaticProps` | `async` Server Components, `fetch()` |
| Component mặc định | Client Component | **Server Component** |
| Streaming | Không | ✅ `loading.tsx`, Suspense |
| Error handling | `_error.tsx` | `error.tsx` (per route) |
| Metadata/SEO | `Head` component | `metadata` export / `generateMetadata()` |
| Middleware | ✅ | ✅ |
| API Routes | `pages/api/` | `app/api/route.ts` (Route Handlers) |

### File conventions trong App Router

```
app/
├── layout.tsx        # Layout chung (persistent, không re-render)
├── page.tsx          # Trang chính /
├── loading.tsx       # Loading UI (auto Suspense boundary)
├── error.tsx         # Error UI (auto Error Boundary)
├── not-found.tsx     # 404 page
├── dashboard/
│   ├── layout.tsx    # Nested layout cho /dashboard/*
│   ├── page.tsx      # /dashboard
│   └── settings/
│       └── page.tsx  # /dashboard/settings
└── api/
    └── users/
        └── route.ts  # API: GET/POST /api/users
```

### Ưu điểm App Router

1. **Server Components mặc định** → bundle size nhỏ hơn
2. **Nested Layouts** → không re-render layout khi navigate
3. **Streaming** → loading.tsx tự động wrap Suspense
4. **Parallel Routes & Intercepting Routes** → UI patterns phức tạp
5. **Server Actions** → mutate data không cần API route

---

## Câu 9: Data fetching trong Next.js 14+ - fetch() với caching, revalidation?

### Các chiến lược caching

```tsx
// 1. Static (default) - Cache vĩnh viễn, chỉ build mới mới fetch lại
const data = await fetch('https://api.example.com/posts');
// hoặc
const data = await fetch('https://api.example.com/posts', {
  cache: 'force-cache', // mặc định
});

// 2. Revalidate theo thời gian (ISR)
const data = await fetch('https://api.example.com/products', {
  next: { revalidate: 3600 }, // revalidate sau 1 giờ
});

// 3. Dynamic - Không cache, fetch mỗi request
const data = await fetch('https://api.example.com/dashboard', {
  cache: 'no-store',
});

// 4. Revalidate theo tag (on-demand)
const data = await fetch('https://api.example.com/posts', {
  next: { tags: ['posts'] },
});

// Khi cần invalidate (trong Server Action hoặc Route Handler):
import { revalidateTag } from 'next/cache';
revalidateTag('posts'); // Invalidate tất cả fetch có tag 'posts'
```

### Route Segment Config

```tsx
// Áp dụng cho toàn bộ page/layout
export const dynamic = 'auto' | 'force-dynamic' | 'force-static';
export const revalidate = 0 | 60 | 3600 | false;
export const fetchCache = 'auto' | 'force-cache' | 'force-no-store';
```

### Server Actions (Mutation)

```tsx
// app/posts/actions.ts
'use server';

import { revalidatePath } from 'next/cache';

export async function createPost(formData: FormData) {
  const title = formData.get('title') as string;
  await db.post.create({ data: { title } });
  revalidatePath('/posts'); // Revalidate trang posts
}

// Sử dụng trong component
<form action={createPost}>
  <input name="title" />
  <button type="submit">Create</button>
</form>
```

---

## Câu 10: Middleware trong Next.js dùng để làm gì?

### Khái niệm
Middleware chạy **TRƯỚC khi request được xử lý** bởi route handler hoặc page. Nó chạy ở Edge Runtime (nhanh, gần user).

### File `middleware.ts` (đặt ở root)

```tsx
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('auth-token')?.value;

  // 1. Authentication: Redirect nếu chưa login
  if (pathname.startsWith('/dashboard') && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Redirect: URL cũ → URL mới
  if (pathname === '/old-page') {
    return NextResponse.redirect(new URL('/new-page', request.url));
  }

  // 3. Rewrite: Hiển thị content khác mà không đổi URL
  if (pathname === '/blog') {
    return NextResponse.rewrite(new URL('/news', request.url));
  }

  // 4. Thêm headers
  const response = NextResponse.next();
  response.headers.set('x-request-id', crypto.randomUUID());
  return response;
}

// Chỉ apply cho các routes matching
export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*', '/old-page', '/blog'],
};
```

### Use cases phổ biến
1. **Authentication/Authorization** — check token, redirect login
2. **Internationalization (i18n)** — detect locale, redirect
3. **A/B Testing** — route user đến variant khác nhau
4. **Bot Protection** — block suspicious requests
5. **Logging & Analytics** — track requests
6. **Geo-blocking** — restrict theo quốc gia

---

# PHẦN 2: NODE.JS

---

## Câu 1: Event Loop hoạt động như thế nào?

### Giải thích đơn giản
Node.js là **single-threaded** nhưng xử lý được concurrent nhờ **Event Loop** — một vòng lặp liên tục kiểm tra và thực thi callbacks.

### 6 Phases của Event Loop

```
   ┌───────────────────────────┐
┌─>│         Timers            │  → setTimeout(), setInterval()
│  └──────────┬────────────────┘
│  ┌──────────┴────────────────┐
│  │      Pending callbacks    │  → I/O callbacks bị defer từ vòng trước
│  └──────────┬────────────────┘
│  ┌──────────┴────────────────┐
│  │      Idle, Prepare        │  → Internal (Node internal use)
│  └──────────┬────────────────┘
│  ┌──────────┴────────────────┐
│  │          Poll             │  → Nhận I/O events, thực thi I/O callbacks
│  └──────────┬────────────────┘
│  ┌──────────┴────────────────┐
│  │         Check             │  → setImmediate()
│  └──────────┬────────────────┘
│  ┌──────────┴────────────────┐
│  │      Close callbacks      │  → socket.on('close')
│  └──────────┬────────────────┘
│             │
└─────────────┘  (lặp lại)
```

### Microtasks vs Macrotasks

```
Microtasks (ưu tiên cao hơn, chạy GIỮA mỗi phase):
  1. process.nextTick()     ← cao nhất
  2. Promise.then/catch/finally
  3. queueMicrotask()

Macrotasks (chạy trong các phases):
  - setTimeout / setInterval  (Timers phase)
  - setImmediate              (Check phase)
  - I/O operations            (Poll phase)
```

### Ví dụ kinh điển

```js
console.log('1 - Start');

setTimeout(() => console.log('2 - setTimeout'), 0);

Promise.resolve().then(() => console.log('3 - Promise'));

process.nextTick(() => console.log('4 - nextTick'));

setImmediate(() => console.log('5 - setImmediate'));

console.log('6 - End');

// Output:
// 1 - Start
// 6 - End
// 4 - nextTick     ← microtask (nextTick queue, ưu tiên nhất)
// 3 - Promise      ← microtask (promise queue)
// 2 - setTimeout   ← macrotask (timers phase)
// 5 - setImmediate ← macrotask (check phase)
```

---

## Câu 2: Blocking vs Non-blocking I/O?

### Blocking I/O (Đồng bộ)

```js
const fs = require('fs');

// ❌ BLOCKING: Thread bị khóa cho đến khi đọc xong file
console.log('Before');
const data = fs.readFileSync('/large-file.txt', 'utf8'); // ← chờ ở đây
console.log('After');  // Chỉ chạy sau khi đọc xong
// Nếu file 5GB → server đứng 5 giây, KHÔNG xử lý được request nào khác
```

### Non-blocking I/O (Bất đồng bộ)

```js
// ✅ NON-BLOCKING: Thread tiếp tục chạy, callback gọi khi xong
console.log('Before');
fs.readFile('/large-file.txt', 'utf8', (err, data) => {
  console.log('File read done'); // Chạy sau khi đọc xong
});
console.log('After'); // Chạy NGAY LẬP TỨC, không chờ

// Hoặc dùng Promises/async-await (vẫn non-blocking)
const data = await fs.promises.readFile('/large-file.txt', 'utf8');
```

### Tại sao quan trọng?

```
Blocking (1 thread bị khóa):
  Request 1: ████████████████████████ (đang đọc DB)
  Request 2:                         ████████ (phải chờ)
  Request 3:                                  ████████ (phải chờ)

Non-blocking (Event Loop xử lý concurrent):
  Request 1: ██──────────██  (gửi query, làm việc khác, nhận kết quả)
  Request 2:   ██──────██    (xử lý song song)
  Request 3:     ██────██    (xử lý song song)
```

**Quy tắc**: KHÔNG BAO GIỜ dùng `*Sync` methods trong production server (readFileSync, writeFileSync...) trừ khi ở startup/initialization.

---

## Câu 3: CommonJS vs ES Modules?

| Tiêu chí | CommonJS (CJS) | ES Modules (ESM) |
|----------|----------------|-------------------|
| Cú pháp import | `const x = require('x')` | `import x from 'x'` |
| Cú pháp export | `module.exports = x` | `export default x` / `export { x }` |
| Loading | **Synchronous** (blocking) | **Asynchronous** (non-blocking) |
| Thời điểm | Runtime (dynamic) | Compile time (static) |
| Tree-shaking | ❌ Không | ✅ Có (loại bỏ code không dùng) |
| Top-level await | ❌ | ✅ |
| File extension | `.js` (default) | `.mjs` hoặc `"type": "module"` trong package.json |
| Dùng trong | Node.js truyền thống | Browser, Node.js hiện đại |

```js
// CommonJS
const express = require('express');
const { Router } = require('express');
module.exports = { app };
module.exports.helper = () => {};

// ES Modules
import express, { Router } from 'express';
export default app;
export const helper = () => {};
```

**Xu hướng**: ESM là tương lai. Các framework mới (Next.js, Vite, Nuxt) mặc định dùng ESM. Tuy nhiên, nhiều package npm vẫn dùng CJS nên cần hiểu cả hai.

---

## Câu 4: Stream trong Node.js là gì? Các loại stream?

### Khái niệm
Stream là cách xử lý data theo **từng phần (chunk)** thay vì load toàn bộ vào memory. Rất quan trọng khi xử lý file lớn, network data.

### 4 loại Stream

```js
const fs = require('fs');
const { Transform } = require('stream');

// 1. Readable Stream - Đọc data
const readStream = fs.createReadStream('large-file.csv');
readStream.on('data', (chunk) => {
  console.log(`Received ${chunk.length} bytes`);
});

// 2. Writable Stream - Ghi data
const writeStream = fs.createWriteStream('output.txt');
writeStream.write('Hello ');
writeStream.write('World');
writeStream.end();

// 3. Duplex Stream - Đọc VÀ Ghi (ví dụ: TCP socket)
const net = require('net');
const socket = new net.Socket(); // vừa đọc vừa ghi

// 4. Transform Stream - Biến đổi data khi đi qua
const upperCase = new Transform({
  transform(chunk, encoding, callback) {
    this.push(chunk.toString().toUpperCase());
    callback();
  }
});
```

### Pipe - Kết nối streams

```js
// Đọc file → nén gzip → ghi file
const { createGzip } = require('zlib');

fs.createReadStream('input.txt')
  .pipe(createGzip())             // Transform: nén
  .pipe(fs.createWriteStream('input.txt.gz'));  // Writable: ghi

// So sánh:
// ❌ Không dùng stream: load toàn bộ file 2GB vào RAM
const data = fs.readFileSync('2gb-file.txt'); // 2GB RAM!

// ✅ Dùng stream: xử lý từng chunk 64KB
fs.createReadStream('2gb-file.txt')  // ~64KB RAM
  .pipe(processTransform)
  .pipe(fs.createWriteStream('output.txt'));
```

---

## Câu 5: Error handling best practices trong Node.js?

### 1. Async/Await với try-catch

```ts
// ✅ Đúng cách
async function getUser(id: string) {
  try {
    const user = await prisma.user.findUniqueOrThrow({ where: { id } });
    return user;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new AppError('User not found', 404);
      }
    }
    throw error; // Re-throw unknown errors
  }
}
```

### 2. Custom Error Class

```ts
class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number,
    public isOperational: boolean = true
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string) { return new AppError(message, 400); }
  static notFound(message: string) { return new AppError(message, 404); }
  static unauthorized(message: string) { return new AppError(message, 401); }
}
```

### 3. Global Error Handler (Express)

```ts
// Centralized error handler middleware
function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  if (err instanceof AppError) {
    // Operational error: lỗi dự đoán được
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  // Programming error: lỗi không dự đoán
  console.error('UNEXPECTED ERROR:', err);
  return res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
}

app.use(errorHandler); // Đặt cuối cùng
```

### 4. Unhandled Rejections & Uncaught Exceptions

```ts
process.on('unhandledRejection', (reason: Error) => {
  console.error('Unhandled Rejection:', reason);
  // Graceful shutdown
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (error: Error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1); // BẮT BUỘC exit vì state có thể corrupted
});
```

---

## Câu 6: Cluster module và Worker Threads - Khác nhau?

### Cluster Module - Nhiều process

```js
const cluster = require('cluster');
const os = require('os');

if (cluster.isPrimary) {
  const numCPUs = os.cpus().length;
  console.log(`Primary process ${process.pid}`);

  // Fork workers = số CPU cores
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on('exit', (worker) => {
    console.log(`Worker ${worker.process.pid} died, restarting...`);
    cluster.fork(); // Auto-restart
  });
} else {
  // Mỗi worker chạy server riêng
  const app = require('./app');
  app.listen(3000);
  console.log(`Worker ${process.pid} started`);
}
```

### Worker Threads - Nhiều thread trong 1 process

```js
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

if (isMainThread) {
  // Main thread: giao việc nặng cho worker
  const worker = new Worker(__filename, {
    workerData: { numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }
  });

  worker.on('message', (result) => {
    console.log('Result:', result); // Nhận kết quả
  });
} else {
  // Worker thread: xử lý CPU-intensive task
  const sum = workerData.numbers.reduce((a, b) => a + b, 0);
  parentPort.postMessage(sum); // Gửi kết quả về main thread
}
```

### So sánh

| | Cluster | Worker Threads |
|--|---------|---------------|
| Đơn vị | Process (tiến trình riêng) | Thread (trong cùng process) |
| Memory | Không chia sẻ (IPC để giao tiếp) | Có thể chia sẻ (SharedArrayBuffer) |
| Use case | **Scale HTTP server** (nhiều request) | **CPU-intensive task** (tính toán nặng) |
| Overhead | Cao (mỗi process ~30MB) | Thấp |
| Crash | Worker crash không ảnh hưởng master | Thread crash có thể ảnh hưởng process |

**Thực tế**: Trong production thường dùng **PM2** (cluster mode) thay vì tự implement cluster.

---

## Câu 7: Memory leak - Cách phát hiện và xử lý?

### Nguyên nhân thường gặp

```js
// 1. ❌ Global variables tích lũy
const cache = {}; // Global object lớn dần theo thời gian
app.get('/data/:id', (req, res) => {
  cache[req.params.id] = fetchData(req.params.id); // Không bao giờ xóa!
});

// 2. ❌ Event listeners không gỡ bỏ
function handleConnection(socket) {
  socket.on('data', processData); // Mỗi connection thêm listener
  // Quên socket.removeListener hoặc socket.off khi disconnect
}

// 3. ❌ Closures giữ reference
function createHandler() {
  const largeData = new Array(1000000).fill('x'); // 1M items
  return function handler(req, res) {
    // handler giữ reference đến largeData MÃI MÃI
    res.send(largeData[0]);
  };
}

// 4. ❌ Timer không clear
setInterval(() => {
  data.push(fetchNewData()); // Array lớn dần, không bao giờ dừng
}, 1000);
```

### Cách phát hiện

```bash
# 1. Node.js built-in: Heap snapshot
node --inspect app.js
# Mở Chrome DevTools → Memory tab → Take Heap Snapshot

# 2. process.memoryUsage()
setInterval(() => {
  const usage = process.memoryUsage();
  console.log(`Heap: ${Math.round(usage.heapUsed / 1024 / 1024)}MB`);
}, 5000);

# 3. Công cụ: clinic.js
npx clinic doctor -- node app.js
```

### Cách xử lý

```js
// 1. ✅ Dùng LRU Cache thay vì object thường
import { LRUCache } from 'lru-cache';
const cache = new LRUCache({ max: 500 }); // Tối đa 500 items

// 2. ✅ Gỡ event listeners
socket.on('close', () => {
  socket.removeAllListeners();
});

// 3. ✅ Dùng WeakMap/WeakRef
const cache = new WeakMap(); // Auto garbage collect khi key không còn reference

// 4. ✅ Clear timers
const timer = setInterval(doWork, 1000);
process.on('SIGTERM', () => clearInterval(timer));
```

---

## Câu 8: Process.nextTick() vs setImmediate() vs setTimeout()?

```js
// setTimeout(fn, 0) - Chạy ở Timers phase (vòng SAU)
setTimeout(() => console.log('setTimeout'), 0);

// setImmediate(fn) - Chạy ở Check phase (vòng HIỆN TẠI hoặc SAU)
setImmediate(() => console.log('setImmediate'));

// process.nextTick(fn) - Chạy NGAY SAU operation hiện tại, TRƯỚC event loop phase tiếp
process.nextTick(() => console.log('nextTick'));
```

### Thứ tự ưu tiên

```
1. process.nextTick()   ← Ưu tiên cao nhất (microtask)
2. Promise.then()       ← Microtask
3. setTimeout(fn, 0)    ← Timers phase
4. setImmediate(fn)     ← Check phase
```

### Khi nào dùng gì?

| | Khi nào dùng |
|--|-------------|
| `process.nextTick()` | Cần chạy callback TRƯỚC bất kỳ I/O nào. Ví dụ: emit event sau constructor |
| `setImmediate()` | Cần chạy callback SAU I/O hiện tại. **Ưu tiên dùng cái này** |
| `setTimeout(fn, 0)` | Tương tự setImmediate nhưng ít predictable hơn |

⚠️ **Cảnh báo**: Lạm dụng `process.nextTick()` có thể starve I/O (I/O callbacks không bao giờ chạy).

---

## Câu 9: Middleware pattern trong Express/Fastify?

### Khái niệm
Middleware là function nhận `(req, res, next)`, xử lý request rồi gọi `next()` để chuyển tiếp.

```
Request → [CORS] → [Auth] → [Validate] → [Controller] → Response
                                              ↓ (error)
                                        [Error Handler]
```

### Các loại middleware

```ts
// 1. Application-level middleware
app.use(cors());                    // Tất cả routes
app.use(express.json());            // Parse JSON body
app.use(morgan('combined'));        // Logging

// 2. Router-level middleware
const router = express.Router();
router.use(authMiddleware);          // Tất cả routes trong router

// 3. Route-specific middleware
app.get('/admin', authMiddleware, roleMiddleware('admin'), adminController);

// 4. Error-handling middleware (4 params)
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({ error: err.message });
});

// 5. Third-party middleware
app.use(helmet());                   // Security headers
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
```

### Custom middleware ví dụ

```ts
// Auth middleware
function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = payload;
    next(); // ← QUAN TRỌNG: chuyển tiếp cho middleware/controller tiếp theo
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

// Validation middleware factory (Higher-order function)
function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ errors: result.error.flatten() });
    }
    req.body = result.data; // Parsed & validated data
    next();
  };
}

// Sử dụng
router.post('/tasks', validate(createTaskSchema), tasksController.create);
```

---

## Câu 10: Security - Helmet, CORS, Rate Limiting, Input Validation?

### 1. Helmet - Security Headers

```ts
import helmet from 'helmet';

app.use(helmet());
// Tự động set các headers:
// X-Content-Type-Options: nosniff
// X-Frame-Options: DENY
// X-XSS-Protection: 0
// Strict-Transport-Security: max-age=15552000
// Content-Security-Policy: default-src 'self'
```

### 2. CORS - Cross-Origin Resource Sharing

```ts
import cors from 'cors';

app.use(cors({
  origin: ['https://myapp.com', 'http://localhost:3000'],  // Whitelist domains
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,     // Cho phép cookies
  maxAge: 86400,          // Preflight cache 24h
}));
```

### 3. Rate Limiting - Chống abuse

```ts
import rateLimit from 'express-rate-limit';

// General rate limit
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 100,                  // Tối đa 100 requests / 15 phút / IP
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
}));

// Strict limit cho login endpoint
app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,                    // Chỉ 5 lần login thử / 15 phút
}));
```

### 4. Input Validation - Zod

```ts
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  name: z.string().min(1).max(255),
  age: z.number().int().min(0).max(150).optional(),
});

// Validate
const result = createUserSchema.safeParse(req.body);
if (!result.success) {
  return res.status(400).json({ errors: result.error.flatten() });
}
// result.data is typed & safe to use
```

### 5. Các biện pháp khác

```ts
// SQL Injection → Dùng ORM/Parameterized queries (KHÔNG string concat)
// ❌ `SELECT * FROM users WHERE id = '${id}'`
// ✅ prisma.user.findUnique({ where: { id } })

// XSS → Escape output, CSP headers (Helmet đã xử lý)

// CSRF → csrf token hoặc SameSite cookies

// Environment variables → KHÔNG commit .env, dùng .env.example
```

---

# PHẦN 3: PHÁT TRIỂN API

---

## Câu 1: RESTful API conventions - HTTP methods, status codes, naming?

### HTTP Methods

| Method | Mục đích | Idempotent? | Request Body? |
|--------|---------|------------|--------------|
| GET | Đọc resource | ✅ Yes | ❌ No |
| POST | Tạo resource mới | ❌ No | ✅ Yes |
| PUT | Thay thế toàn bộ resource | ✅ Yes | ✅ Yes |
| PATCH | Cập nhật một phần | ❌ No | ✅ Yes |
| DELETE | Xóa resource | ✅ Yes | ❌ No |

### URL Naming Conventions

```
✅ Đúng:
  GET    /api/v1/users              # Danh sách users
  GET    /api/v1/users/123          # User cụ thể
  GET    /api/v1/users/123/posts    # Posts của user 123
  POST   /api/v1/users              # Tạo user
  PATCH  /api/v1/users/123          # Cập nhật user
  DELETE /api/v1/users/123          # Xóa user

  # Filtering, sorting, pagination qua query params
  GET /api/v1/users?status=active&sort=-createdAt&page=2&limit=20

❌ Sai:
  GET /api/v1/getUsers              # Không dùng động từ
  GET /api/v1/user                  # Dùng số nhiều
  POST /api/v1/users/create         # POST đã ngụ ý "create"
  GET /api/v1/User_List             # Không viết hoa, dùng hyphen thay underscore
```

### Status Codes thường dùng

```
2xx Success:
  200 OK              → GET, PATCH thành công
  201 Created         → POST tạo thành công (trả về resource + Location header)
  204 No Content      → DELETE thành công (không cần trả body)

4xx Client Error:
  400 Bad Request     → Input không hợp lệ (validation fail)
  401 Unauthorized    → Chưa xác thực (thiếu hoặc sai token)
  403 Forbidden       → Đã xác thực nhưng không có quyền
  404 Not Found       → Resource không tồn tại
  409 Conflict        → Trùng lặp (email đã tồn tại)
  422 Unprocessable   → Dữ liệu hợp lệ về format nhưng sai logic
  429 Too Many Req    → Rate limit exceeded

5xx Server Error:
  500 Internal Error  → Bug server, lỗi không mong đợi
  503 Service Unavail → Server đang maintenance
```

---

## Câu 2: API versioning - Các chiến lược?

### 1. URL Path versioning (phổ biến nhất)

```
GET /api/v1/users
GET /api/v2/users    ← version mới, có thể thay đổi response format

// Express setup
app.use('/api/v1', v1Router);
app.use('/api/v2', v2Router);
```

### 2. Header versioning

```
GET /api/users
Accept: application/vnd.myapp.v2+json
```

### 3. Query parameter versioning

```
GET /api/users?version=2
```

### So sánh

| Chiến lược | Ưu điểm | Nhược điểm |
|-----------|---------|-----------|
| URL Path | Rõ ràng, dễ test (browser), dễ cache | URL thay đổi |
| Header | URL sạch | Khó test, khó debug |
| Query Param | Dễ implement | Dễ quên, khó enforce |

**Khuyến nghị**: Dùng **URL Path versioning** (`/api/v1/`) — đơn giản, rõ ràng, phổ biến nhất.

---

## Câu 3: Authentication - JWT vs Session? OAuth2 flow?

### JWT Flow

```
1. Client gửi POST /api/auth/login { email, password }
2. Server verify → tạo JWT → trả về { accessToken, refreshToken }
3. Client lưu token (httpOnly cookie hoặc memory)
4. Mỗi request: Authorization: Bearer <accessToken>
5. Server verify token, extract user info từ payload
6. Khi accessToken hết hạn → dùng refreshToken để lấy token mới
```

```ts
// Tạo JWT
const accessToken = jwt.sign(
  { userId: user.id, role: user.role },  // payload
  process.env.JWT_SECRET,
  { expiresIn: '15m' }                   // ngắn hạn
);

const refreshToken = jwt.sign(
  { userId: user.id },
  process.env.REFRESH_SECRET,
  { expiresIn: '7d' }                    // dài hạn
);
```

### Session Flow

```
1. Client gửi POST /api/auth/login { email, password }
2. Server verify → tạo session trong store (Redis) → set cookie (sessionId)
3. Mỗi request: browser tự gửi cookie
4. Server lookup sessionId trong Redis → lấy user info
5. Logout: xóa session khỏi Redis
```

### OAuth2 (Authorization Code Flow)

```
1. User click "Login with Google"
2. Redirect → Google Authorization Server
3. User đồng ý → Google redirect về callback URL với `code`
4. Server dùng `code` + `client_secret` → đổi lấy `access_token` từ Google
5. Server dùng `access_token` → gọi Google API lấy user profile
6. Server tạo session/JWT cho user
```

---

## Câu 4: Authorization - RBAC, ABAC?

### RBAC (Role-Based Access Control)

```ts
// Mỗi user có 1 hoặc nhiều roles
// Mỗi role có permissions

const roles = {
  admin:  ['users:read', 'users:write', 'users:delete', 'posts:*'],
  editor: ['posts:read', 'posts:write', 'posts:delete'],
  viewer: ['posts:read'],
};

// Middleware
function authorize(...requiredPermissions: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = req.user.role; // Từ JWT/session
    const userPermissions = roles[userRole];

    const hasPermission = requiredPermissions.every(
      perm => userPermissions.includes(perm) || userPermissions.includes('*')
    );

    if (!hasPermission) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
}

// Sử dụng
router.delete('/users/:id', authenticate, authorize('users:delete'), deleteUser);
```

### ABAC (Attribute-Based Access Control)

```ts
// Quyết định dựa trên ATTRIBUTES (thuộc tính) của user, resource, context
// Linh hoạt hơn RBAC nhưng phức tạp hơn

function canEditPost(user: User, post: Post): boolean {
  // User là author HOẶC admin
  if (post.authorId === user.id) return true;
  if (user.role === 'admin') return true;

  // Editor chỉ edit bài trong department mình
  if (user.role === 'editor' && user.department === post.department) return true;

  return false;
}
```

| | RBAC | ABAC |
|--|------|------|
| Dựa trên | Role (vai trò) | Attributes (thuộc tính) |
| Độ phức tạp | Đơn giản | Phức tạp |
| Linh hoạt | Trung bình | Cao |
| Use case | Phần lớn app | App phức tạp (healthcare, finance) |

---

## Câu 5: Pagination - Cursor-based vs Offset-based?

### Offset-based Pagination

```sql
-- Trang 3, mỗi trang 20 items
SELECT * FROM posts
ORDER BY created_at DESC
LIMIT 20 OFFSET 40;  -- skip 40, lấy 20
```

```ts
// API
GET /api/posts?page=3&limit=20

// Response
{
  "data": [...],
  "meta": {
    "page": 3,
    "limit": 20,
    "total": 1000,
    "totalPages": 50
  }
}
```

### Cursor-based Pagination

```sql
-- Lấy 20 items SAU cursor (id hoặc createdAt)
SELECT * FROM posts
WHERE created_at < '2024-01-15T10:30:00Z'  -- cursor
ORDER BY created_at DESC
LIMIT 20;
```

```ts
// API
GET /api/posts?cursor=2024-01-15T10:30:00Z&limit=20

// Response
{
  "data": [...],
  "meta": {
    "nextCursor": "2024-01-14T08:00:00Z",  // cursor cho trang tiếp
    "hasMore": true
  }
}
```

### So sánh

| | Offset-based | Cursor-based |
|--|-------------|-------------|
| Jump to page | ✅ Được (page=5) | ❌ Không (chỉ next/prev) |
| Performance | ❌ Chậm khi offset lớn | ✅ Nhanh (dùng index) |
| Data consistency | ❌ Bị lệch khi data thay đổi | ✅ Ổn định |
| Implement | Đơn giản | Phức tạp hơn |
| Use case | Admin tables, search results | Feeds, infinite scroll, realtime |

**Thực tế**: Phần lớn app dùng **Offset-based** vì đơn giản. Chuyển sang **Cursor-based** khi có performance issue hoặc cần infinite scroll.

---

## Câu 6: Rate limiting - Tại sao và cách implement?

### Tại sao cần?
1. **Chống DDoS/Brute force** — giới hạn request từ 1 IP
2. **Bảo vệ tài nguyên** — tránh server quá tải
3. **Fair usage** — đảm bảo tất cả user được phục vụ
4. **Chi phí** — tránh bill cloud tăng bất thường

### Các thuật toán

```
1. Fixed Window    → Đếm request trong khoảng thời gian cố định (đơn giản)
2. Sliding Window  → Cửa sổ trượt (chính xác hơn)
3. Token Bucket    → Mỗi user có "bucket" token, mỗi request tiêu 1 token
4. Leaky Bucket    → Request vào queue, xử lý tốc độ cố định
```

### Implementation với Express

```ts
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

const redis = new Redis();

// Dùng Redis store cho production (multi-server)
const limiter = rateLimit({
  store: new RedisStore({ sendCommand: (...args) => redis.call(...args) }),
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,  // RateLimit-* headers
  legacyHeaders: false,
  message: { error: 'Too many requests' },
  keyGenerator: (req) => req.ip || 'unknown', // Rate limit theo IP
});

app.use('/api/', limiter);
```

### Response headers

```
RateLimit-Limit: 100          → Tổng request cho phép
RateLimit-Remaining: 95       → Còn lại bao nhiêu
RateLimit-Reset: 1640000000   → Thời gian reset (unix timestamp)
```

---

## Câu 7: API Documentation - Swagger/OpenAPI?

### OpenAPI Specification (OAS)

```yaml
# openapi.yaml
openapi: 3.0.0
info:
  title: Task Management API
  version: 1.0.0

paths:
  /api/tasks:
    get:
      summary: List all tasks
      parameters:
        - name: status
          in: query
          schema:
            type: string
            enum: [todo, in_progress, done]
      responses:
        '200':
          description: Success
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Task'

components:
  schemas:
    Task:
      type: object
      properties:
        id:
          type: string
          format: uuid
        title:
          type: string
        status:
          type: string
          enum: [todo, in_progress, done]
```

### Swagger UI với Express (swagger-jsdoc + swagger-ui-express)

```ts
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

const specs = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'My API', version: '1.0.0' },
  },
  apis: ['./src/modules/**/*.routes.ts'], // Đọc JSDoc comments
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
```

---

## Câu 8: Error handling - Chuẩn hóa error response?

### Chuẩn Error Response Format

```json
// Lỗi đơn giản
{
  "status": "error",
  "statusCode": 404,
  "message": "Task not found"
}

// Lỗi validation (nhiều fields)
{
  "status": "error",
  "statusCode": 400,
  "message": "Validation failed",
  "errors": {
    "title": ["Title is required"],
    "email": ["Invalid email format"],
    "age": ["Must be a positive number"]
  }
}

// Production vs Development
{
  "status": "error",
  "statusCode": 500,
  "message": "Internal server error",
  "stack": "Error: ... (CHỈ hiện ở development)"
}
```

### Implementation

```ts
class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number,
    public errors?: Record<string, string[]>
  ) {
    super(message);
  }
}

function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  // Lỗi từ Prisma
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        status: 'error',
        statusCode: 409,
        message: 'Resource already exists',
      });
    }
  }

  // Lỗi không xác định
  const statusCode = 500;
  res.status(statusCode).json({
    status: 'error',
    statusCode,
    message: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}
```

---

## Câu 9: Validation - Zod, Joi, class-validator?

### So sánh

| | Zod | Joi | class-validator |
|--|-----|-----|----------------|
| TypeScript | ✅ First-class (infer types) | ⚠️ Cần @types | ✅ Decorators |
| Bundle size | ~13KB | ~140KB | ~30KB |
| Style | Functional | Fluent API | Decorator-based |
| Framework | Any | Express, Hapi | NestJS |
| Phổ biến | 🔥 Đang lên | Mature | NestJS ecosystem |

### Zod (Khuyến nghị cho TypeScript)

```ts
import { z } from 'zod';

// Schema = Type + Validation trong 1
const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  dueDate: z.string().datetime().optional(),
  tags: z.array(z.string()).max(10).optional(),
});

// Auto-infer TypeScript type
type CreateTaskInput = z.infer<typeof createTaskSchema>;
// = { title: string; description?: string; priority: 'low'|'medium'|'high'; ... }

// Validate
const result = createTaskSchema.safeParse(req.body);
if (!result.success) {
  // result.error.flatten() → { fieldErrors: { title: ['Too short'], ... } }
  throw new AppError('Validation failed', 400, result.error.flatten().fieldErrors);
}
const validData = result.data; // Typed & safe
```

### Middleware validation factory

```ts
function validate(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: result.error.flatten().fieldErrors,
      });
    }
    req.body = result.data;
    next();
  };
}

// Sử dụng
router.post('/tasks', validate(createTaskSchema), controller.create);
```

---

## Câu 10: GraphQL vs REST - Khi nào chọn gì?

### REST

```
GET /api/users/123
→ { id, name, email, avatar, bio, createdAt, ... } (toàn bộ fields)

GET /api/users/123/posts
→ [{ id, title, content, ... }] (request thứ 2)

GET /api/users/123/followers
→ [{ id, name, ... }] (request thứ 3)
```

### GraphQL

```graphql
# 1 request duy nhất, lấy đúng những gì cần
query {
  user(id: "123") {
    name
    email
    posts(limit: 5) {
      title
      commentCount
    }
    followersCount
  }
}
```

### So sánh

| | REST | GraphQL |
|--|------|---------|
| Over-fetching | ✅ Hay xảy ra | ❌ Lấy đúng fields cần |
| Under-fetching | ✅ Cần nhiều requests | ❌ 1 request đủ |
| Caching | ✅ HTTP caching tự nhiên | ⚠️ Phức tạp hơn |
| Learning curve | Thấp | Trung bình |
| File upload | ✅ Đơn giản | ⚠️ Cần multipart spec |
| Error handling | HTTP status codes | 200 + errors array |
| Tooling | Đơn giản | Apollo, Relay (nặng) |
| Real-time | WebSocket/SSE riêng | Subscriptions built-in |

### Khi nào chọn gì?

**Chọn REST khi**:
- API đơn giản, CRUD operations
- Cần HTTP caching mạnh
- Team chưa biết GraphQL
- Public API (REST dễ consume hơn)

**Chọn GraphQL khi**:
- Frontend cần flexibility cao (mobile vs web cần data khác nhau)
- Nhiều nested relationships
- Microservices cần API Gateway gộp nhiều services
- Cần real-time subscriptions

---

# PHẦN 4: POSTGRESQL

---

## Câu 1: SQL Joins - INNER, LEFT, RIGHT, FULL, CROSS?

```sql
-- Sample data
-- users: [1-Alice, 2-Bob, 3-Charlie]
-- orders: [orderId=1 userId=1, orderId=2 userId=1, orderId=3 userId=4(deleted user)]

-- 1. INNER JOIN: Chỉ lấy records khớp CẢ HAI bảng
SELECT u.name, o.id AS order_id
FROM users u
INNER JOIN orders o ON u.id = o.user_id;
-- Kết quả: Alice-order1, Alice-order2
-- (Bob không có order, order3 không có user → bị loại)

-- 2. LEFT JOIN: Lấy TẤT CẢ bên trái + match bên phải (NULL nếu không khớp)
SELECT u.name, o.id AS order_id
FROM users u
LEFT JOIN orders o ON u.id = o.user_id;
-- Kết quả: Alice-order1, Alice-order2, Bob-NULL, Charlie-NULL

-- 3. RIGHT JOIN: Ngược với LEFT JOIN (tất cả bên phải)
SELECT u.name, o.id AS order_id
FROM users u
RIGHT JOIN orders o ON u.id = o.user_id;
-- Kết quả: Alice-order1, Alice-order2, NULL-order3

-- 4. FULL OUTER JOIN: Lấy TẤT CẢ từ cả hai bảng
SELECT u.name, o.id AS order_id
FROM users u
FULL OUTER JOIN orders o ON u.id = o.user_id;
-- Kết quả: Alice-order1, Alice-order2, Bob-NULL, Charlie-NULL, NULL-order3

-- 5. CROSS JOIN: Tích Descartes (mỗi row bên trái × mỗi row bên phải)
SELECT u.name, s.size
FROM users u
CROSS JOIN sizes s;
-- 3 users × 3 sizes = 9 rows
```

### Khi nào dùng gì?

| Join | Use case |
|------|----------|
| INNER JOIN | Chỉ cần records có data ở cả 2 bảng (phổ biến nhất) |
| LEFT JOIN | Lấy tất cả từ bảng chính + data liên quan (nếu có) |
| RIGHT JOIN | Hiếm dùng (đổi thứ tự bảng + LEFT JOIN) |
| FULL OUTER JOIN | Cần tất cả data từ 2 bảng (reconciliation, reports) |
| CROSS JOIN | Tạo tổ hợp (sizes × colors, timeslots × rooms) |

---

## Câu 2: Index - Các loại index? Khi nào tạo index?

### Index là gì?
Index giống như **mục lục** của sách — giúp database tìm data nhanh mà không cần scan toàn bộ bảng.

### Các loại index trong PostgreSQL

```sql
-- 1. B-tree (mặc định) → =, <, >, <=, >=, BETWEEN, IN, LIKE 'abc%'
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_name ON users(name varchar_pattern_ops); -- LIKE

-- 2. Hash → CHỈ dùng cho = (equality), nhanh hơn B-tree cho =
CREATE INDEX idx_users_email_hash ON users USING HASH (email);

-- 3. GIN (Generalized Inverted Index) → JSONB, Array, Full-text search
CREATE INDEX idx_posts_tags ON posts USING GIN (tags);
CREATE INDEX idx_products_metadata ON products USING GIN (metadata jsonb_path_ops);

-- 4. GiST (Generalized Search Tree) → Geometry, Range, Full-text
CREATE INDEX idx_locations_coords ON locations USING GIST (coordinates);

-- 5. Composite Index (nhiều cột)
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
-- Hữu ích cho: WHERE user_id = 1 AND status = 'pending'
-- Cũng hữu ích cho: WHERE user_id = 1 (leftmost prefix)
-- KHÔNG hữu ích cho: WHERE status = 'pending' (không có cột đầu)

-- 6. Partial Index (chỉ index một phần data)
CREATE INDEX idx_orders_pending ON orders(created_at)
WHERE status = 'pending';  -- Chỉ index orders đang pending

-- 7. Unique Index
CREATE UNIQUE INDEX idx_users_email_unique ON users(email);
```

### Khi nào NÊN / KHÔNG NÊN tạo index

```
✅ NÊN tạo khi:
  - Cột dùng trong WHERE, JOIN ON, ORDER BY thường xuyên
  - Bảng lớn (>10,000 rows)
  - Cột có high cardinality (nhiều giá trị khác nhau)
  - Foreign key columns (PostgreSQL KHÔNG auto index FK!)

❌ KHÔNG NÊN khi:
  - Bảng nhỏ (<1,000 rows) → full scan nhanh hơn
  - Cột low cardinality (boolean, status ít giá trị) → partial index thay thế
  - Bảng write-heavy (INSERT/UPDATE nhiều) → index làm chậm write
  - Cột hiếm khi query
```

### Kiểm tra index có hoạt động không

```sql
EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'test@example.com';
-- Nếu thấy "Index Scan" → index đang được dùng ✅
-- Nếu thấy "Seq Scan" → chưa dùng index ❌
```

---

## Câu 3: Transaction & ACID?

### ACID Properties

| Property | Giải thích | Ví dụ |
|----------|-----------|-------|
| **Atomicity** | Tất cả hoặc không gì cả | Chuyển tiền: trừ A VÀ cộng B, không được chỉ 1 |
| **Consistency** | Data luôn hợp lệ theo constraints | Balance không thể âm |
| **Isolation** | Transaction không ảnh hưởng lẫn nhau | 2 người chuyển tiền cùng lúc |
| **Durability** | Data đã commit thì không mất | Server crash sau commit → data vẫn còn |

### Transaction trong PostgreSQL

```sql
BEGIN;
  -- Trừ tiền người gửi
  UPDATE accounts SET balance = balance - 1000 WHERE id = 'sender_id';
  
  -- Kiểm tra (không cho phép balance âm)
  -- Nếu balance < 0 → ROLLBACK
  
  -- Cộng tiền người nhận
  UPDATE accounts SET balance = balance + 1000 WHERE id = 'receiver_id';
  
  -- Ghi log giao dịch
  INSERT INTO transactions (from_id, to_id, amount) VALUES ('sender_id', 'receiver_id', 1000);
COMMIT;
-- Nếu bất kỳ step nào lỗi → tự động ROLLBACK tất cả
```

### Transaction trong Prisma

```ts
// Interactive transaction
await prisma.$transaction(async (tx) => {
  // 1. Trừ tiền
  const sender = await tx.account.update({
    where: { id: senderId },
    data: { balance: { decrement: amount } },
  });

  // 2. Kiểm tra
  if (sender.balance < 0) {
    throw new Error('Insufficient funds'); // → auto ROLLBACK
  }

  // 3. Cộng tiền
  await tx.account.update({
    where: { id: receiverId },
    data: { balance: { increment: amount } },
  });
});
```

### Isolation Levels

```sql
-- Từ thấp đến cao (trade-off: cao hơn = an toàn hơn nhưng chậm hơn)
READ UNCOMMITTED  → Đọc data chưa commit (dirty read) — PG không hỗ trợ
READ COMMITTED    → Chỉ đọc data đã commit (DEFAULT trong PostgreSQL)
REPEATABLE READ   → Đọc consistent trong 1 transaction
SERIALIZABLE      → Tuần tự hoá (an toàn nhất, chậm nhất)

SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
```

---

## Câu 4: Normalization - 1NF, 2NF, 3NF?

### 1NF (First Normal Form) — Mỗi ô chỉ chứa 1 giá trị

```
❌ Vi phạm 1NF:
| id | name  | phones                    |
|----|-------|---------------------------|
| 1  | Alice | 0901234567, 0912345678    |  ← nhiều giá trị trong 1 ô

✅ 1NF:
users:  | id | name  |
        | 1  | Alice |

phones: | id | user_id | phone      |
        | 1  | 1       | 0901234567 |
        | 2  | 1       | 0912345678 |
```

### 2NF — Không có partial dependency (mọi non-key phụ thuộc TOÀN BỘ primary key)

```
❌ Vi phạm 2NF (composite key: student_id + course_id):
| student_id | course_id | student_name | grade |
|------------|-----------|-------------|-------|
| 1          | CS101     | Alice       | A     |
student_name chỉ phụ thuộc student_id, KHÔNG phụ thuộc course_id

✅ 2NF: Tách ra
students: | student_id | student_name |
enrollments: | student_id | course_id | grade |
```

### 3NF — Không có transitive dependency (non-key không phụ thuộc non-key khác)

```
❌ Vi phạm 3NF:
| emp_id | emp_name | dept_id | dept_name |
dept_name phụ thuộc dept_id (non-key → non-key)

✅ 3NF: Tách ra
employees:   | emp_id | emp_name | dept_id |
departments: | dept_id | dept_name |
```

### Khi nào KHÔNG normalize?

```
Denormalization (cố ý vi phạm) khi:
- Read-heavy, cần performance (tránh JOIN)
- Reporting / Analytics
- Caching computed values

Ví dụ: Lưu `order_total` trong bảng orders thay vì tính lại từ order_items mỗi lần.
```

---

## Câu 5: Primary Key vs Unique Key vs Foreign Key?

| | Primary Key | Unique Key | Foreign Key |
|--|-------------|-----------|-------------|
| Mục đích | Xác định duy nhất 1 row | Đảm bảo giá trị không trùng | Liên kết với PK bảng khác |
| NULL | ❌ Không cho phép | ✅ Cho phép (1 NULL) | ✅ Cho phép |
| Số lượng/bảng | 1 duy nhất | Nhiều | Nhiều |
| Auto index | ✅ Tự tạo | ✅ Tự tạo | ❌ Cần tạo thủ công (PG) |
| Ví dụ | `id` | `email`, `username` | `user_id → users.id` |

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),     -- PK
  email VARCHAR(255) UNIQUE NOT NULL,                 -- Unique
  username VARCHAR(100) UNIQUE NOT NULL               -- Unique
);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id)          -- FK
    ON DELETE CASCADE                                  -- Xóa user → xóa posts
    ON UPDATE CASCADE,
  category_id UUID REFERENCES categories(id)          -- FK (nullable)
    ON DELETE SET NULL                                 -- Xóa category → set NULL
);

-- ⚠️ Quan trọng: Tạo index cho FK columns!
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_category_id ON posts(category_id);
```

---

## Câu 6: Query optimization - EXPLAIN ANALYZE?

### EXPLAIN ANALYZE — Xem query plan thực tế

```sql
EXPLAIN ANALYZE
SELECT u.name, COUNT(p.id) as post_count
FROM users u
LEFT JOIN posts p ON u.id = p.author_id
WHERE u.status = 'active'
GROUP BY u.id
ORDER BY post_count DESC
LIMIT 10;
```

### Đọc kết quả EXPLAIN

```
Limit  (cost=100.00..100.50 rows=10 width=40) (actual time=5.2..5.3 rows=10 loops=1)
  → Sort  (cost=100.00..102.50 rows=1000 width=40) (actual time=5.1..5.2 rows=10 loops=1)
      Sort Key: (count(p.id)) DESC
      → HashAggregate  (cost=80.00..90.00 rows=1000 width=40) (actual time=4.0..4.5 rows=1000 loops=1)
          → Hash Left Join  (cost=30.00..70.00 rows=5000 width=36) (actual time=1.0..3.0 rows=5000 loops=1)
              → Seq Scan on users u  (cost=0.00..20.00 rows=1000 width=20) (actual time=0.1..0.5 rows=1000 loops=1)
                    Filter: (status = 'active')
              → Hash  (cost=15.00..15.00 rows=5000 width=16) (actual time=0.8..0.8 rows=5000 loops=1)
                    → Seq Scan on posts p  (cost=0.00..15.00 rows=5000 width=16)

Planning Time: 0.2 ms
Execution Time: 5.5 ms
```

### Điều cần chú ý

```
1. Seq Scan → Full table scan (có thể cần index)
2. Index Scan → Tốt, đang dùng index
3. Nested Loop → Chậm với bảng lớn (cần Hash Join)
4. actual time → Thời gian thực tế (ms)
5. rows → Số rows thực tế vs ước lượng

Nếu rows ước lượng SAI nhiều → chạy ANALYZE table_name; để cập nhật statistics
```

### Tips tối ưu

```sql
-- 1. Tạo index cho WHERE clause
CREATE INDEX idx_users_status ON users(status) WHERE status = 'active';

-- 2. Composite index cho nhiều điều kiện
CREATE INDEX idx_orders_user_date ON orders(user_id, created_at DESC);

-- 3. Tránh SELECT *
SELECT id, name, email FROM users;  -- Chỉ lấy cột cần

-- 4. Dùng EXISTS thay IN cho subquery lớn
-- ❌ Chậm
SELECT * FROM users WHERE id IN (SELECT user_id FROM orders WHERE total > 1000);
-- ✅ Nhanh
SELECT * FROM users u WHERE EXISTS (
  SELECT 1 FROM orders o WHERE o.user_id = u.id AND o.total > 1000
);
```

---

## Câu 7: Connection pooling - Tại sao cần?

### Vấn đề không có pooling

```
Mỗi request → Mở connection mới → Query → Đóng connection
  Request 1: [Open 50ms] → [Query 10ms] → [Close 20ms]
  Request 2: [Open 50ms] → [Query 10ms] → [Close 20ms]
  Request 3: [Open 50ms] → [Query 10ms] → [Close 20ms]
  → Overhead: 70ms × 1000 requests = 70 giây wasted

PostgreSQL mặc định chỉ cho 100 connections → 101 request → bị từ chối!
```

### Connection Pooling

```
Pool giữ sẵn N connections, tái sử dụng:
  Request 1: [Lấy conn từ pool 1ms] → [Query 10ms] → [Trả conn về pool 1ms]
  Request 2: [Lấy conn từ pool 1ms] → [Query 10ms] → [Trả conn về pool 1ms]
  → Overhead: 2ms × 1000 requests = 2 giây (giảm 97%)
```

### Prisma Connection Pool

```ts
// schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=20&pool_timeout=10"

// Prisma tự động quản lý pool
// connection_limit: số connection tối đa (default: num_cpus * 2 + 1)
// pool_timeout: thời gian chờ lấy connection (giây)
```

### External Pool: PgBouncer

```
App → PgBouncer (pooler, 1000 connections) → PostgreSQL (20 connections)

Dùng khi:
- Nhiều app instances (horizontal scaling)
- Serverless functions (mỗi invocation = 1 connection)
- PostgreSQL connection limit thấp
```

---

## Câu 8: Migration - Quản lý schema changes?

### Khái niệm
Migration = **version control cho database schema**. Mỗi thay đổi schema là 1 file migration.

### Prisma Migrations

```bash
# 1. Sửa schema.prisma
# 2. Tạo migration
npx prisma migrate dev --name add_user_avatar

# Tự động tạo file:
# prisma/migrations/
#   20240115120000_init/
#     migration.sql
#   20240120150000_add_user_avatar/
#     migration.sql
```

```sql
-- prisma/migrations/20240120150000_add_user_avatar/migration.sql
ALTER TABLE "users" ADD COLUMN "avatar_url" TEXT;
CREATE INDEX "idx_users_avatar" ON "users"("avatar_url");
```

### Migration commands

```bash
# Development
npx prisma migrate dev           # Tạo & apply migration
npx prisma migrate dev --name X  # Tạo với tên cụ thể
npx prisma migrate reset         # Reset DB + apply tất cả migrations

# Production
npx prisma migrate deploy        # Chỉ apply pending migrations (KHÔNG tạo mới)

# Status
npx prisma migrate status        # Xem migrations đã/chưa apply
```

### Best Practices

```
1. KHÔNG BAO GIỜ sửa migration đã được apply
2. Mỗi migration nên reversible (có thể rollback)
3. Test migration trên staging trước production
4. Backup database trước khi migrate production
5. Commit migration files vào git
6. Tránh destructive changes (DROP TABLE) → rename + deprecate
```

---

## Câu 9: N+1 query problem - Cách giải quyết?

### Vấn đề

```ts
// ❌ N+1 Problem: 1 query + N queries
const users = await prisma.user.findMany(); // 1 query: SELECT * FROM users (100 users)

for (const user of users) {
  const posts = await prisma.post.findMany({
    where: { authorId: user.id }
  });
  // 100 queries: SELECT * FROM posts WHERE author_id = ?
}
// Tổng: 101 queries! 🐌
```

### Giải pháp

```ts
// ✅ Giải pháp 1: Eager Loading (Prisma include)
const users = await prisma.user.findMany({
  include: { posts: true }
});
// SQL: SELECT * FROM users
//      SELECT * FROM posts WHERE author_id IN (1, 2, 3, ..., 100)
// Tổng: 2 queries ✅

// ✅ Giải pháp 2: JOIN
const usersWithPosts = await prisma.user.findMany({
  include: {
    posts: {
      select: { id: true, title: true },
      take: 5, // Chỉ lấy 5 posts mới nhất
      orderBy: { createdAt: 'desc' }
    }
  }
});

// ✅ Giải pháp 3: Batch loading thủ công
const users = await prisma.user.findMany();
const userIds = users.map(u => u.id);
const posts = await prisma.post.findMany({
  where: { authorId: { in: userIds } }
});
// Group posts by userId
const postsByUser = posts.reduce((acc, post) => {
  (acc[post.authorId] ||= []).push(post);
  return acc;
}, {});
```

### Phát hiện N+1

```ts
// Prisma logging
const prisma = new PrismaClient({
  log: ['query'], // Log tất cả SQL queries
});

// Nếu thấy query lặp đi lặp lại nhiều lần → N+1!
```

---

## Câu 10: PostgreSQL specific - JSONB, Array, CTE, Window Functions?

### JSONB — Lưu trữ JSON linh hoạt

```sql
-- Tạo cột JSONB
CREATE TABLE products (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'
);

-- Insert
INSERT INTO products (id, name, metadata) VALUES (
  gen_random_uuid(),
  'iPhone 15',
  '{"color": "blue", "storage": 256, "specs": {"ram": 8, "camera": "48MP"}}'
);

-- Query
SELECT name, metadata->>'color' AS color              -- text
FROM products
WHERE metadata->'specs'->>'ram' = '8';                 -- nested access

SELECT * FROM products
WHERE metadata @> '{"color": "blue"}';                 -- contains

-- GIN Index cho JSONB
CREATE INDEX idx_products_metadata ON products USING GIN (metadata);
```

### Array — Lưu mảng giá trị

```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY,
  title TEXT,
  tags TEXT[] DEFAULT '{}'                              -- Array of text
);

INSERT INTO posts (id, title, tags) VALUES (
  gen_random_uuid(), 'Hello', ARRAY['tech', 'nodejs', 'tutorial']
);

-- Query
SELECT * FROM posts WHERE 'tech' = ANY(tags);           -- Chứa 'tech'
SELECT * FROM posts WHERE tags @> ARRAY['tech', 'nodejs']; -- Chứa cả 2
SELECT * FROM posts WHERE array_length(tags, 1) > 2;    -- Hơn 2 tags
```

### CTE (Common Table Expressions) — WITH clause

```sql
-- CTE giúp query phức tạp dễ đọc hơn
WITH active_users AS (
  SELECT id, name, email
  FROM users
  WHERE status = 'active'
  AND last_login > NOW() - INTERVAL '30 days'
),
user_stats AS (
  SELECT
    au.id,
    au.name,
    COUNT(p.id) AS post_count,
    MAX(p.created_at) AS last_post_at
  FROM active_users au
  LEFT JOIN posts p ON au.id = p.author_id
  GROUP BY au.id, au.name
)
SELECT * FROM user_stats
WHERE post_count > 5
ORDER BY post_count DESC;

-- Recursive CTE (cây phân cấp)
WITH RECURSIVE category_tree AS (
  -- Base case
  SELECT id, name, parent_id, 0 AS depth
  FROM categories
  WHERE parent_id IS NULL
  
  UNION ALL
  
  -- Recursive case
  SELECT c.id, c.name, c.parent_id, ct.depth + 1
  FROM categories c
  JOIN category_tree ct ON c.parent_id = ct.id
)
SELECT * FROM category_tree ORDER BY depth;
```

### Window Functions — Tính toán trên "cửa sổ" rows

```sql
-- ROW_NUMBER: Đánh số thứ tự
SELECT
  name,
  department,
  salary,
  ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC) AS rank_in_dept
FROM employees;
-- Kết quả: Mỗi department, nhân viên được xếp hạng theo lương

-- RANK / DENSE_RANK
-- RANK: 1, 2, 2, 4 (skip)
-- DENSE_RANK: 1, 2, 2, 3 (không skip)

-- Running total
SELECT
  date,
  amount,
  SUM(amount) OVER (ORDER BY date) AS running_total
FROM transactions;

-- So sánh với giá trị trước đó
SELECT
  month,
  revenue,
  revenue - LAG(revenue) OVER (ORDER BY month) AS growth,
  LEAD(revenue) OVER (ORDER BY month) AS next_month_revenue
FROM monthly_revenue;

-- Percent rank
SELECT
  name,
  salary,
  PERCENT_RANK() OVER (ORDER BY salary) AS percentile
FROM employees;
```

---

# PHẦN 5: TƯ DUY KIẾN TRÚC & CODE CÓ CẤU TRÚC

---

## Câu 1: SOLID Principles

### S - Single Responsibility Principle (SRP)

```ts
// ❌ Vi phạm: UserService làm quá nhiều việc
class UserService {
  createUser() { ... }
  sendWelcomeEmail() { ... }  // Không phải business logic user
  generateReport() { ... }    // Không liên quan
  uploadAvatar() { ... }      // File handling
}

// ✅ Đúng: Mỗi class 1 nhiệm vụ
class UserService {
  createUser() { ... }
  updateUser() { ... }
}

class EmailService {
  sendWelcomeEmail() { ... }
}

class ReportService {
  generateReport() { ... }
}

class FileUploadService {
  uploadAvatar() { ... }
}
```

### O - Open/Closed Principle (OCP)
Open for extension, closed for modification.

```ts
// ❌ Vi phạm: Phải sửa code cũ khi thêm loại mới
function calculateDiscount(type: string, price: number) {
  if (type === 'regular') return price * 0.1;
  if (type === 'premium') return price * 0.2;
  if (type === 'vip') return price * 0.3; // Phải thêm if mới
}

// ✅ Đúng: Mở rộng bằng cách THÊM, không SỬA
interface DiscountStrategy {
  calculate(price: number): number;
}

class RegularDiscount implements DiscountStrategy {
  calculate(price: number) { return price * 0.1; }
}

class PremiumDiscount implements DiscountStrategy {
  calculate(price: number) { return price * 0.2; }
}

// Thêm VIP → chỉ cần tạo class mới, KHÔNG sửa code cũ
class VipDiscount implements DiscountStrategy {
  calculate(price: number) { return price * 0.3; }
}
```

### L - Liskov Substitution Principle (LSP)
Subclass phải thay thế được parent class.

```ts
// ❌ Vi phạm: Square thay đổi behavior của Rectangle
class Rectangle {
  setWidth(w: number) { this.width = w; }
  setHeight(h: number) { this.height = h; }
}

class Square extends Rectangle {
  setWidth(w: number) { this.width = w; this.height = w; } // Thay đổi behavior!
}

// ✅ Đúng: Dùng interface/abstract class phù hợp
interface Shape {
  area(): number;
}

class Rectangle implements Shape {
  constructor(private width: number, private height: number) {}
  area() { return this.width * this.height; }
}

class Square implements Shape {
  constructor(private side: number) {}
  area() { return this.side * this.side; }
}
```

### I - Interface Segregation Principle (ISP)
Không ép implement interface không cần.

```ts
// ❌ Vi phạm: Bird phải implement swim
interface Animal {
  fly(): void;
  swim(): void;
  walk(): void;
}

class Bird implements Animal {
  fly() { ... }
  swim() { throw new Error('Birds cant swim'); } // ❌
  walk() { ... }
}

// ✅ Đúng: Tách interface nhỏ
interface Flyable { fly(): void; }
interface Swimmable { swim(): void; }
interface Walkable { walk(): void; }

class Bird implements Flyable, Walkable {
  fly() { ... }
  walk() { ... }
}

class Duck implements Flyable, Swimmable, Walkable {
  fly() { ... }
  swim() { ... }
  walk() { ... }
}
```

### D - Dependency Inversion Principle (DIP)
Depend on abstractions, not concretions.

```ts
// ❌ Vi phạm: Service phụ thuộc trực tiếp vào implementation
class UserService {
  private repo = new PostgresUserRepository(); // Tight coupling!

  getUser(id: string) {
    return this.repo.findById(id);
  }
}

// ✅ Đúng: Phụ thuộc vào interface (abstraction)
interface UserRepository {
  findById(id: string): Promise<User | null>;
  create(data: CreateUserDto): Promise<User>;
}

class UserService {
  constructor(private repo: UserRepository) {} // Inject dependency

  getUser(id: string) {
    return this.repo.findById(id);
  }
}

// Có thể swap implementation dễ dàng
const service = new UserService(new PostgresUserRepository());
const testService = new UserService(new InMemoryUserRepository()); // testing
```

---

## Câu 2: Clean Architecture - Separation of Concerns

### Nguyên tắc

```
Request Flow:
  Client → Controller → Service → Repository → Database
                                                   ↓
  Client ← Controller ← Service ← Repository ← Database

Mỗi layer chỉ biết layer bên dưới nó:
  - Controller BIẾT Service, KHÔNG BIẾT Repository/Database
  - Service BIẾT Repository interface, KHÔNG BIẾT Database cụ thể
  - Repository BIẾT Database, KHÔNG BIẾT Controller/Service
```

### Ví dụ thực tế

```ts
// 1. CONTROLLER — HTTP concerns only
class TasksController {
  constructor(private service: TasksService) {}

  async create(req: Request, res: Response) {
    const data = req.body;                    // Lấy input từ HTTP
    const task = await this.service.create(data); // Gọi service
    res.status(201).json(task);               // Trả HTTP response
  }
  // KHÔNG có: SQL query, validation logic, business rules
}

// 2. SERVICE — Business logic
class TasksService {
  constructor(private repo: TasksRepository) {}

  async create(data: CreateTaskDto) {
    // Business rules
    if (data.dueDate && new Date(data.dueDate) < new Date()) {
      throw new AppError('Due date must be in the future', 400);
    }
    return this.repo.create(data);
  }
  // KHÔNG có: req/res, SQL, HTTP status codes
}

// 3. REPOSITORY — Data access
class TasksRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateTaskDto) {
    return this.prisma.task.create({ data });
  }
  // KHÔNG có: Business logic, HTTP concerns
}
```

### Lợi ích

```
1. Testable: Mock repository → test service logic mà không cần DB
2. Maintainable: Đổi DB (Postgres → MongoDB) → chỉ sửa Repository
3. Scalable: Team member làm song song (người làm controller, người làm service)
4. Readable: Biết ngay code ở đâu, làm gì
```

---

## Câu 3: Design Patterns thường dùng

### Repository Pattern

```ts
// Interface
interface ITaskRepository {
  findAll(filter?: TaskFilter): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  create(data: CreateTaskDto): Promise<Task>;
  update(id: string, data: UpdateTaskDto): Promise<Task>;
  delete(id: string): Promise<void>;
}

// Implementation
class PrismaTaskRepository implements ITaskRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(filter?: TaskFilter): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: {
        ...(filter?.status && { status: filter.status }),
        ...(filter?.priority && { priority: filter.priority }),
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  // ... other methods
}
```

### Factory Pattern

```ts
// Tạo notifications dựa trên loại
class NotificationFactory {
  static create(type: string, data: NotificationData): Notification {
    switch (type) {
      case 'email':
        return new EmailNotification(data);
      case 'sms':
        return new SmsNotification(data);
      case 'push':
        return new PushNotification(data);
      default:
        throw new Error(`Unknown notification type: ${type}`);
    }
  }
}

const notification = NotificationFactory.create('email', data);
notification.send();
```

### Strategy Pattern

```ts
// Các chiến lược pricing khác nhau
interface PricingStrategy {
  calculate(basePrice: number, quantity: number): number;
}

class RegularPricing implements PricingStrategy {
  calculate(basePrice: number, quantity: number) {
    return basePrice * quantity;
  }
}

class BulkPricing implements PricingStrategy {
  calculate(basePrice: number, quantity: number) {
    const discount = quantity >= 100 ? 0.2 : quantity >= 50 ? 0.1 : 0;
    return basePrice * quantity * (1 - discount);
  }
}

class OrderService {
  constructor(private pricing: PricingStrategy) {}

  calculateTotal(items: OrderItem[]) {
    return items.reduce((total, item) =>
      total + this.pricing.calculate(item.price, item.quantity), 0
    );
  }
}
```

---

## Câu 4: Project Structure - Feature-based vs Layer-based

### Layer-based (theo tầng)

```
src/
├── controllers/
│   ├── authController.ts
│   ├── userController.ts
│   └── postController.ts
├── services/
│   ├── authService.ts
│   ├── userService.ts
│   └── postService.ts
├── repositories/
│   ├── userRepository.ts
│   └── postRepository.ts
├── models/
│   ├── User.ts
│   └── Post.ts
└── middleware/
    ├── auth.ts
    └── validate.ts

❌ Nhược điểm: Khi làm feature "users", phải mở 4+ folders
```

### Feature-based (theo module) — KHUYẾN NGHỊ

```
src/
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.routes.ts
│   │   ├── auth.validation.ts
│   │   ├── auth.types.ts
│   │   └── __tests__/
│   │       └── auth.service.test.ts
│   ├── users/
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   ├── users.repository.ts
│   │   ├── users.routes.ts
│   │   └── users.types.ts
│   └── posts/
│       └── ...
├── shared/
│   ├── middleware/
│   ├── database/
│   ├── errors/
│   └── utils/
├── config/
│   └── index.ts
└── app.ts

✅ Ưu điểm:
  - Mỗi module là self-contained
  - Dễ navigate (tất cả liên quan nằm cùng folder)
  - Dễ scale team (assign module cho team member)
  - Dễ tách thành microservice sau này
```

---

# PHẦN 6: CÂU HỎI TÌNH HUỐNG (BEHAVIORAL)

---

## Câu hỏi: Kể về một challenge kỹ thuật bạn đã giải quyết?

### Template trả lời (STAR Method)

```
S (Situation): Mô tả bối cảnh
T (Task): Nhiệm vụ/mục tiêu
A (Action): Bạn đã làm gì (chi tiết kỹ thuật)
R (Result): Kết quả đạt được (số liệu cụ thể)
```

### Ví dụ mẫu

```
S: Hệ thống e-commerce có API trả về danh sách sản phẩm rất chậm (~3 giây)
   khi có hơn 50,000 sản phẩm.

T: Tối ưu response time xuống dưới 500ms.

A: 
  1. Dùng EXPLAIN ANALYZE phát hiện query đang Seq Scan
  2. Tạo composite index cho (category_id, status, created_at)
  3. Chuyển từ offset pagination sang cursor-based
  4. Thêm Redis cache cho categories ít thay đổi
  5. Chỉ SELECT các cột cần thiết thay vì SELECT *

R:
  - Response time giảm từ 3s xuống 200ms (giảm 93%)
  - Database CPU usage giảm 60%
  - Hệ thống handle được 3x traffic
```

---

## Câu hỏi: Bạn chọn tech stack như thế nào cho một dự án mới?

```
Tôi đánh giá dựa trên các tiêu chí:

1. Yêu cầu dự án:
   - SEO quan trọng? → Next.js (SSR/SSG)
   - SPA đơn thuần? → React + Vite
   - Realtime? → Socket.io hoặc WebSocket

2. Team familiarity:
   - Team biết gì? → Ưu tiên tech team đã biết
   - Có thời gian học? → Có thể thử tech mới

3. Ecosystem & Community:
   - Thư viện/tools đủ cho requirements?
   - Community lớn → dễ tìm solution khi gặp bug

4. Scalability:
   - Dự kiến traffic thế nào?
   - Horizontal scaling dễ không?

5. Developer Experience:
   - TypeScript? (type safety, IDE support)
   - Testing tools? (Jest, Vitest)
   - CI/CD integration?

Ví dụ cho dự án này:
  - Next.js: SEO, SSR, App Router hiện đại
  - Node.js/Express: Team fullstack JS, đơn giản
  - PostgreSQL: Relational data, ACID, mature
  - Prisma: Type-safe ORM, migration
  - Zod: Validation + TypeScript types
```

---

## Câu hỏi: Bạn xử lý conflict trong team như thế nào?

```
Ví dụ: Trong team có disagreement về chọn MongoDB hay PostgreSQL.

1. Lắng nghe: Hiểu lý do mỗi bên (MongoDB: flexibility, PostgreSQL: ACID)
2. Data-driven: List ra requirements cụ thể
   - Có cần transactions? → PostgreSQL
   - Schema thay đổi thường xuyên? → MongoDB
   - Relationships phức tạp? → PostgreSQL
3. POC/Benchmark: Nếu cần, build prototype nhỏ với cả 2, so sánh
4. Team decision: Cùng quyết định, document lý do (ADR - Architecture Decision Record)
5. Commit: Khi đã quyết, tất cả follow, không "I told you so"
```

---

# PHẦN 7: TYPESCRIPT NÂNG CAO (BONUS)

---

## Generics

```ts
// Generic function
function getFirst<T>(arr: T[]): T | undefined {
  return arr[0];
}
getFirst<number>([1, 2, 3]); // number
getFirst(['a', 'b']); // string (inferred)

// Generic với constraint
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { name: 'Alice', age: 30 };
getProperty(user, 'name'); // string
getProperty(user, 'foo'); // ❌ Error: 'foo' không tồn tại

// Generic interface
interface ApiResponse<T> {
  data: T;
  meta: { total: number; page: number };
}

type UserListResponse = ApiResponse<User[]>;
type UserDetailResponse = ApiResponse<User>;
```

## Utility Types

```ts
interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
}

// Partial<T> — Tất cả fields optional
type UpdateUserDto = Partial<User>;
// = { id?: string; name?: string; ... }

// Pick<T, K> — Chỉ lấy một số fields
type UserPreview = Pick<User, 'id' | 'name'>;
// = { id: string; name: string }

// Omit<T, K> — Bỏ một số fields
type CreateUserDto = Omit<User, 'id' | 'createdAt'>;
// = { name: string; email: string; password: string }

// Required<T> — Tất cả fields bắt buộc
type StrictUser = Required<User>;

// Record<K, V> — Object với key type K, value type V
type RolePermissions = Record<'admin' | 'user', string[]>;
// = { admin: string[]; user: string[] }

// Exclude<T, U> — Loại bỏ types
type Status = 'active' | 'inactive' | 'banned';
type ActiveStatus = Exclude<Status, 'banned'>;
// = 'active' | 'inactive'

// ReturnType<T> — Lấy return type của function
function getUser() { return { id: '1', name: 'Alice' }; }
type UserType = ReturnType<typeof getUser>;
// = { id: string; name: string }
```

## Type Guards

```ts
// typeof guard
function processValue(value: string | number) {
  if (typeof value === 'string') {
    return value.toUpperCase(); // TypeScript biết đây là string
  }
  return value.toFixed(2); // TypeScript biết đây là number
}

// instanceof guard
if (error instanceof AppError) {
  console.log(error.statusCode); // TypeScript biết đây là AppError
}

// Custom type guard
interface Dog { bark(): void; breed: string; }
interface Cat { meow(): void; color: string; }

function isDog(animal: Dog | Cat): animal is Dog {
  return 'bark' in animal;
}

function handleAnimal(animal: Dog | Cat) {
  if (isDog(animal)) {
    animal.bark(); // TypeScript biết đây là Dog
  } else {
    animal.meow(); // TypeScript biết đây là Cat
  }
}

// Discriminated Union (recommended)
type Shape =
  | { type: 'circle'; radius: number }
  | { type: 'rectangle'; width: number; height: number }
  | { type: 'triangle'; base: number; height: number };

function area(shape: Shape): number {
  switch (shape.type) {
    case 'circle':
      return Math.PI * shape.radius ** 2;
    case 'rectangle':
      return shape.width * shape.height;
    case 'triangle':
      return 0.5 * shape.base * shape.height;
  }
}
```

---

*📌 Ghi nhớ: Đọc kỹ từng phần, thực hành code ví dụ, và chuẩn bị 2-3 câu chuyện thực tế từ kinh nghiệm bản thân để minh hoạ.*
