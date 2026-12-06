# DEFEAT

Website DEFEAT: React 19, React Router 8 (framework mode), Tailwind CSS 4, shadcn/ui, Lenis.
Chỉ có frontend: mọi trang được prerender thành HTML tĩnh lúc build, không cần server.

## Lệnh

```bash
npm install
npm run dev        # http://localhost:5173, hot reload
npm run typecheck
npm run build      # xuất ra build/client
npm start          # xem thử bản build
```

## Cấu trúc

Theo [Bulletproof React](https://github.com/alan2207/bulletproof-react): code chia theo tính năng, phần dùng chung tách riêng.

```
src/
├── app/                 # lớp ứng dụng: ghép mọi thứ lại
│   ├── root.tsx         #   khung HTML, favicon, error boundary, Lenis
│   ├── routes.ts        #   bảng route: thêm trang mới ở đây
│   ├── routes/          #   mỗi file là một trang, chỉ lo meta và ghép các feature
│   └── app.css          #   Tailwind + theme shadcn
├── features/            # mỗi tính năng/khu vực nội dung một thư mục
│   └── home/
│       └── components/  #   cùng cấp có thể thêm: hooks/, data/, types/, utils/ khi cần
├── components/          # component dùng chung
│   └── shadcn/ui/       #   shadcn (thêm bằng `npx shadcn@latest add <tên>`)
├── hooks/               # hook dùng chung
├── lib/                 # tiện ích và cấu hình thư viện (cn, ...)
└── config/              # cấu hình site: tên, URL, mô tả, pageMeta cho SEO
public/                  # file tĩnh truy cập bằng URL: logo, favicon, ảnh OG
```

## Quy ước

- **Chiều import một chiều:** `components/ hooks/ lib/ config/` → `features/` → `app/`. Phần dùng chung không import từ `features/`; `features/` không import từ `app/`.
- **Feature không import lẫn nhau.** Cần dùng chung thì chuyển phần đó lên `components/`, `hooks/` hoặc `lib/`, hoặc ghép hai feature ở `app/routes/`.
- **Trang mới:** tạo `src/app/routes/<tên>.tsx`, khai báo trong `src/app/routes.ts`, nội dung đặt ở `src/features/<tên>/`.
- **Thư mục con chỉ tạo khi có file.** Không tạo sẵn thư mục rỗng.
- **Import bằng alias `~/`** (`~/features/home/components/hero`), không dùng `../../`.
- **Tên file kebab-case** (`use-lenis.ts`, `hero.tsx`), giống shadcn.
- **Thông tin chung của site** chỉ sửa trong `src/config/site.ts`.
- **Không sửa tay nhiều vào `components/shadcn/ui/`.** Muốn biến thể riêng thì bọc lại ở `components/` hoặc trong feature.
