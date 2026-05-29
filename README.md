# F-Solution Lead Automation

Hệ thống tự động thu thập Lead khách hàng từ Facebook Groups bằng Playwright crawler và lưu dữ liệu vào Supabase.

## Công nghệ sử dụng

- **Framework**: Next.js 14 App Router
- **Ngôn ngữ**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn UI + Radix UI
- **Icons**: Lucide React
- **Charts**: Recharts
- **Database**: Supabase (PostgreSQL)
- **Form Validation**: React Hook Form + Zod
- **Table**: TanStack Table
- **Notifications**: Sonner Toast
- **Animation**: Framer Motion
- **State Management**: React Query + Zustand
- **Theme**: next-themes (Dark/Light mode)

## Tính năng

### Dashboard Overview
- KPI Cards: Tổng lead, lead mới hôm nay, nhóm đang quét, trạng thái cookie
- Biểu đồ line chart số lead theo ngày
- Danh sách lead mới nhất

### Quản lý Lead
- Bảng dữ liệu với TanStack Table
- Filter theo trạng thái và tìm kiếm
- Cập nhật trạng thái inline
- Phân trang

### Cài đặt
- Quản lý Cookie Facebook
- Quản lý Facebook Groups
- Toggle bật/tắt group
- CRUD operations cho cookie và group

## Cài đặt

### Yêu cầu

- Node.js 18+
- npm hoặc yarn
- Tài khoản Supabase

### 1. Clone project

```bash
git clone <repo-url>
cd f-solution-lead-automation
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình biến môi trường

```bash
cp .env.example .env.local
```

Sửa file `.env.local` với thông tin Supabase của bạn:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Tạo database trên Supabase

Chạy SQL sau trong Supabase SQL Editor:

```sql
-- Tạo bảng leads
CREATE TABLE leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_facebook TEXT,
  content TEXT,
  source_group TEXT,
  matched_keyword TEXT,
  status TEXT DEFAULT 'NEW',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tạo bảng fb_cookies
CREATE TABLE fb_cookies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  account_name TEXT NOT NULL,
  cookie_string TEXT NOT NULL,
  user_agent TEXT,
  status TEXT DEFAULT 'LIVE',
  last_used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tạo bảng fb_groups
CREATE TABLE fb_groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id TEXT NOT NULL,
  group_name TEXT NOT NULL,
  last_scan_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tạo bảng users
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'sale',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE fb_cookies ENABLE ROW LEVEL SECURITY;
ALTER TABLE fb_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Tạo policies (cho phép authenticated users truy cập)
CREATE POLICY "Allow authenticated users" ON leads FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users" ON fb_cookies FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users" ON fb_groups FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users" ON users FOR ALL TO authenticated USING (true);
```

### 5. Chạy development server

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`

## Deploy lên Vercel

### Cách 1: Qua GitHub (Khuyến nghị)

**Bước 1:** Push code lên GitHub

```bash
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/f-solution-lead-automation.git
git push -u origin main
```

**Bước 2:** Import vào Vercel

1. Truy cập [vercel.com](https://vercel.com) và đăng nhập
2. Click **Add New...** → **Project**
3. Import project từ GitHub repository của bạn
4. Trong phần **Environment Variables**, thêm:
   - `NEXT_PUBLIC_SUPABASE_URL` = URL Supabase của bạn
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Anon Key từ Supabase
5. Click **Deploy**

### Cách 2: Qua Vercel CLI

```bash
# Cài đặt Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy production
vercel --prod
```

### Cấu hình Domain tùy chỉnh (Optional)

1. Trong Vercel Dashboard, vào project → **Settings** → **Domains**
2. Thêm domain của bạn (ví dụ: `lead.f-solution.vn`)
3. Cập nhật DNS records theo hướng dẫn

## Cấu trúc thư mục

```
├── app/                          # Next.js App Router
│   ├── dashboard/                # Dashboard pages
│   │   ├── leads/               # Leads management
│   │   ├── settings/            # Settings page
│   │   ├── layout.tsx           # Dashboard layout
│   │   └── page.tsx            # Dashboard overview
│   ├── login/                   # Login page
│   ├── layout.tsx              # Root layout
│   ├── globals.css             # Global styles
│   └── page.tsx               # Redirect to dashboard
├── components/
│   ├── ui/                     # Shadcn UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── table.tsx
│   │   └── ...
│   └── ui/                     # Custom components
│       ├── kpi-card.tsx
│       ├── page-header.tsx
│       ├── status-badge.tsx
│       └── ...
├── hooks/                       # Custom hooks
│   ├── use-data.ts
│   └── use-debounce.ts
├── lib/
│   ├── supabase/               # Supabase clients
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   └── utils.ts                # Utility functions
├── providers/                   # React providers
│   └── index.tsx
├── services/                    # API services
│   ├── auth.ts
│   └── supabase.ts
├── types/                      # TypeScript types
│   └── index.ts
├── middleware.ts               # Next.js middleware
├── tailwind.config.ts          # Tailwind config
└── package.json
```

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
```

## License

MIT License - F-Solution © 2024
