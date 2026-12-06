# DEFEAT

Monorepo cho các site của DEFEAT: React 19, React Router 8, Tailwind CSS 4, shadcn/ui.
Chỉ có frontend: mỗi site được prerender thành HTML tĩnh và chạy trên một Cloudflare Worker riêng.

| App | Tên miền | Nội dung |
| --- | --- | --- |
| `apps/main` | defeat.vn | Trang chính |
| `apps/help` | help.defeat.vn | Hướng dẫn cho khách hàng |
| `apps/docs` | docs.defeat.vn | Tài liệu nội bộ, ghi chú, linh tinh |

## Lệnh

Chạy ở thư mục gốc:

```bash
npm install
npm run dev:main        # hoặc dev:help, dev:docs
npm run typecheck      # cả monorepo
npm run build          # cả monorepo
npm run deploy:main     # hoặc deploy:help, deploy:docs
```

Muốn đổi cổng thì chạy trong thư mục app: `cd apps/help && npx react-router dev --port 5190`.

## Cấu trúc

```
apps/
├── main/                 # defeat.vn
│   └── src/
│       ├── app/          #   root, routes, app.css
│       ├── features/     #   mỗi tính năng một thư mục (light-grid, ...)
│       ├── hooks/
│       └── config/
├── help/                 # help.defeat.vn
│   ├── content/          #   các trang .mdx
│   └── src/              #   root, route, cấu hình site
└── docs/                 # docs.defeat.vn, giống help
packages/
├── ui/                   # dùng chung cho mọi app
│   ├── src/components/   #   shadcn/ui
│   ├── src/styles/       #   globals.css: Tailwind + theme
│   └── public/           #   logo, favicon (thư mục public của mọi app)
└── docs-kit/             # dùng chung cho help và docs
    └── src/              #   layout, mục lục, hiển thị MDX, plugin Vite
```

## Quy ước

- **Import package dùng chung bằng tên:** `@defeat/ui/components/button`, `@defeat/docs-kit/docs-page`.
- **Import trong cùng app bằng alias `~/`:** `~/features/light-grid/light-grid`.
- **Chiều phụ thuộc:** `apps/*` → `packages/*`, không ngược lại. App không import lẫn nhau.
- **Thêm component shadcn:** chạy trong `packages/ui`: `cd packages/ui && npx shadcn@latest add <tên>`.
- **Logo, favicon:** chỉ đặt trong `packages/ui/public`, mọi app đều dùng thư mục này.
- **Thêm site mới:** chép `apps/help`, đổi `name` trong `package.json`, `src/config/site.ts` và `wrangler.jsonc`.

## Viết trang cho help và docs

Mỗi trang là một file `.mdx` trong `apps/<app>/content/`. Tên file là đường dẫn:
`content/bat-dau.mdx` → `/bat-dau`, `content/index.mdx` → `/`.

```mdx
---
title: Bắt đầu
description: Mô tả ngắn hiện trên Google.
order: 1
---

# Bắt đầu

Nội dung viết bằng Markdown.
```

`order` quyết định thứ tự trong mục lục. Trang mới tự có trong mục lục và tự được prerender.
