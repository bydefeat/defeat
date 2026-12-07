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
npm run dev:main       # hoặc dev:help, dev:docs
npm run typecheck      # cả monorepo
npm run build          # cả monorepo
npm run deploy:main    # hoặc deploy:help, deploy:docs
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
│   └── src/              #   root, layout, cấu hình site
└── docs/                 # docs.defeat.vn, giống help
packages/
├── ui/                   # dùng chung cho mọi app
│   ├── src/components/   #   shadcn/ui
│   ├── src/styles/       #   globals.css: Tailwind + theme
│   └── public/           #   logo, favicon (thư mục public của mọi app)
└── docs-kit/             # dùng chung cho help và docs
    └── src/              #   layout, mục lục, route từ MDX, plugin Vite
```

## Quy ước

- **Import package dùng chung bằng tên:** `@defeat/ui/components/button`, `@defeat/docs-kit/docs-layout`.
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
Mỗi trang là một route riêng nên chỉ tải nội dung của trang đang xem; thêm bao nhiêu trang cũng không làm nặng trang khác.

**Nhóm trong mục lục:** đặt trang vào thư mục con. `content/tai-khoan/doi-mat-khau.mdx` → `/tai-khoan/doi-mat-khau`, nằm trong nhóm `tai-khoan`.
Tên và thứ tự của nhóm lấy từ `title` và `order` của `content/tai-khoan/index.mdx`; thiếu file này thì nhóm mang tên thư mục.

Riêng help: thêm `popular: true` vào frontmatter để bài viết hiện ở mục "Bài viết phổ biến" trên trang chủ; mỗi thư mục con là một danh mục, `index.mdx` của thư mục là trang danh mục (tiêu đề, mô tả trên thẻ danh mục). Giao diện help nằm trong `apps/help/src/components`.

Ô **Tìm trang** trên mục lục lọc theo tiêu đề và mô tả, gõ có dấu hay không dấu đều được.

## Việc còn lại

- **CI/CD (GitHub Actions):** mỗi PR chạy `typecheck` và `build`; merge vào nhánh production thì tự `deploy` app nào có thay đổi; mỗi PR có link preview qua `wrangler versions upload`. Cần chốt nhánh production trước (`master` hay `main`).
- **Tìm kiếm toàn văn:** ô tìm hiện chỉ lọc tiêu đề và mô tả. Khi nhiều trang, thêm Pagefind chạy sau `build` để tìm trong cả nội dung.
