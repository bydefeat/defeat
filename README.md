# DEFEAT

Monorepo cho các site của DEFEAT: React 19, React Router 8, Tailwind CSS 4, shadcn/ui.
Chỉ có frontend: mỗi site được prerender thành HTML tĩnh và chạy trên một Cloudflare Worker riêng.

| App         | Tên miền       | Nội dung                                                 |
| ----------- | -------------- | -------------------------------------------------------- |
| `apps/main` | defeat.vn      | Trang chính                                              |
| `apps/help` | help.defeat.vn | Hướng dẫn cho khách hàng                                 |
| `apps/docs` | docs.defeat.vn | Tài liệu DefeatScript, DefeatDB, DefeatCanvas, DefeatLSP |
| `apps/io`   | io.defeat.vn   | Tài liệu kỹ thuật các bộ khung code                      |

## Lệnh

Chạy ở thư mục gốc:

```bash
npm install
npm run dev:main       # hoặc dev:help, dev:docs, dev:io
npm run typecheck      # cả monorepo
npm run check          # Vite+: Oxlint + Oxfmt + kiểm tra kiểu (npm run fix để tự sửa)
npm test               # Vitest
npm run build          # cả monorepo
npm run deploy:main    # hoặc deploy:help, deploy:docs, deploy:io
```

Cổng dev cố định để link chéo giữa các site chạy đúng: main `5173`, help `5174`, docs `5175`, io `5176` (khớp `packages/ui/src/lib/brand.ts`). Cổng bận thì lệnh dừng (`--strictPort`) thay vì nhảy sang cổng khác. Muốn đổi cổng: `cd apps/help && npx react-router dev --port 5190`, rồi chạy app khác kèm biến tương ứng để link chéo trỏ đúng: `VITE_HELP_URL=http://localhost:5190 npm run dev:main`.

## Cấu trúc

```
apps/
├── main/                 # defeat.vn
│   └── src/
│       ├── app/          #   root, routes, app.css
│       ├── features/     #   mỗi tính năng một thư mục (light-grid, ...)
│       ├── hooks/
│       └── config/
├── help/                 # help.defeat.vn, chạy trên Fumadocs
│   ├── content/          #   các trang .mdx và meta.json
│   └── src/              #   root, route, cấu hình site
├── docs/                 # docs.defeat.vn, dùng docs-kit
└── io/                   # io.defeat.vn, Fumadocs, tài liệu theo phiên bản
    ├── content/          #   <bộ khung>/<phiên bản>/… .mdx và meta.json
    └── src/              #   root, route, header chọn phiên bản
packages/
├── ui/                   # dùng chung cho mọi app
│   ├── src/components/   #   shadcn/ui
│   ├── src/styles/       #   globals.css: Tailwind + theme
│   └── public/           #   logo, favicon (thư mục public của mọi app)
└── docs-kit/             # layout tài liệu của docs
    └── src/              #   layout, mục lục, route từ MDX, plugin Vite
```

## Quy ước

- **Import package dùng chung bằng tên:** `@defeat/ui/components/button`.
- **Import trong cùng app bằng alias `~/`:** `~/features/light-grid/light-grid`.
- **Chiều phụ thuộc:** `apps/*` → `packages/*`, không ngược lại. App không import lẫn nhau.
- **Thêm component shadcn:** chạy trong `packages/ui`: `cd packages/ui && npx shadcn@latest add <tên>`.
- **Logo, favicon:** chỉ đặt trong `packages/ui/public`, mọi app đều dùng thư mục này.
- **Thêm site mới:** chép `apps/help`, đổi `name` trong `package.json`, `src/config/site.ts` và `wrangler.jsonc`.

## Viết trang cho docs

Docs (docs.defeat.vn) là tài liệu song ngữ của DefeatScript và các gói đi kèm, bố cục như io: chọn gói trên header, hàng tab Hướng dẫn / Hàm / Event / Enum, thanh bên theo tab. Tiếng Việt ở `/`, tiếng Anh ở `/en`.

- Hướng dẫn viết tay: `apps/docs/content/<vi|en>/<gói>/guide/` (`defeatscript`, `defeat-db`, `defeat-canvas`, `defeat-lsp`). Hai ngôn ngữ cùng tên file; liên kết trong bài viết không kèm `/en`, site tự thêm.
- Trang tra cứu (mỗi hàm, event, enum một trang) được sinh lúc `dev` và `build` từ `apps/docs/reference/` và không commit: sửa mô tả trong `reference/descriptions/` (tiếng Việt) và `reference/descriptions-en/` (tiếng Anh). Cách cập nhật khi gói ra bản mới: `apps/docs/reference/README.md`.
- Kiểm tra cú pháp MDX nhanh: `node apps/docs/scripts/check-mdx.mjs apps/docs/content`.

## Viết trang cho help (Fumadocs)

Help dùng [Fumadocs](https://fumadocs.dev) (`fumadocs-ui` bản base-ui) kèm shadcn: sidebar thu gọn được, mục lục bên phải, tìm kiếm ⌘K chạy tĩnh (Orama), không cần server.

```
apps/help/content/
├── meta.json                 # title gốc và thứ tự các space
├── defeat-softcard/          # một space = một sản phẩm, dịch vụ hoặc chủ đề chung
│   ├── meta.json             # title, description, root: true, icon, pages
│   ├── index.mdx             # trang Tổng quan: title, description, kind: product|service|general, order, logo?
│   ├── system-requirements.mdx # title, description, popular?
│   └── ...
└── general/                  # tài khoản, thanh toán, hỗ trợ
```

- **Thêm sản phẩm/dịch vụ:** tạo thư mục có `meta.json` (`"root": true` để thành một tab trong menu chọn space) và `index.mdx`, rồi thêm tên thư mục vào `content/meta.json`.
- **Thêm bài:** thêm file `.mdx`, rồi ghi tên file vào `pages` của `meta.json` trong space. Bài không có trong `pages` sẽ bị xếp cuối.
- **Mục trong sidebar:** viết `"---Cài đặt---"` trong `pages`; các bài phía sau thuộc mục đó. Trang Tổng quan tự liệt kê bài theo các mục này.
- `icon` là đường dẫn ảnh (`/products/...webp`) hoặc tên icon lucide (`Code`, `Globe`, `Cloud`…).
- `popular: true` đưa bài lên mục "Bài viết phổ biến" ở trang chủ help.
- Bài không viết `# Tiêu đề`: trang tự hiện `title` và `description`.
- Component dùng được trong bài: các component mặc định của Fumadocs (`Callout`, `Cards`, `Card`…) và `<Placeholder />`, `<ContactLink>`, `<ContactTable />`, `<Faq><FaqItem q="…">…</FaqItem></Faq>`.
- Link và thông tin liên hệ giữa các site lấy từ `packages/ui/src/lib/brand.ts` (đổi bằng `VITE_MAIN_URL`, `VITE_HELP_URL`, `VITE_DOCS_URL`), không hardcode.
