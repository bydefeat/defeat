# Tối ưu build docs.defeat.vn

## Hiện trạng (đo ngày 21/12/2026)

| | Số lượng | Dung lượng |
|---|---|---|
| Tổng file trong `build/client` | 8056 | 368 MB |
| File HTML | 1884 | 325 MB |
| File `.data` | 3760 | 12,5 MB |
| File `.md` trong `llms.mdx` | 1871 | 3,2 MB |

- Thời gian build: 324 giây.
- HTML chia theo loại trang:
  - Trang function, event, enum: 1749 file, 306 MB.
  - Trang guide và các trang khác: 135 file, 19 MB.
- Mỗi trang HTML nặng khoảng 175 KB. Nội dung riêng của một hàm chỉ chiếm khoảng 3–5 KB. Phần còn lại lặp y hệt ở mọi trang. Ví dụ, trang `defeatscript/functions/addbutton` (196 KB):
  - 98 SVG nhúng thẳng, tổng 97 KB:
    - 27 KB là lớp glow của wordmark ở footer (`wordmark-glow.tsx`). Lớp này ẩn cho tới khi rê chuột, vì nó lặp lại path của wordmark 6 lần.
    - 26 KB là 51 icon mũi tên giống nhau trong sidebar (`sidebar.tsx`).
  - 74 KB là thuộc tính `class` (chuỗi Tailwind lặp ở mỗi dòng sidebar).
  - 64 KB là 115 link trong sidebar. Phần này chồng lên phần SVG và class ở trên.

## Kiểm chứng đã làm

- **File `.data` không dùng tới.** Mình mở trang trong trình duyệt và ghi lại request:
  - Trang function, event, enum không bao giờ tải file `.data`. `clientLoader` của chúng tự đọc chunk JSON, không gọi `serverLoader`.
  - File `.data` của các route trả file (`llms.mdx/*.md.data`, `robots.txt.data`, `sitemap.xml.data`, `llms.txt.data`, `api/search.data`, `_headers.data`) cũng không bao giờ được tải.
  - Chỉ trang guide (`routes/docs`) và trang chủ cần file `.data` khi chuyển trang phía client.
- **Một HTML dùng chung cho nhiều URL.** Thử trên `wrangler dev`: file `_redirects` của Cloudflare với luật `/:pkg/functions/* /__spa-fallback 200` trả cùng một khung HTML với mã 200, không cần Worker. URL không khớp luật nào vẫn trả 404 thật.

## Đề xuất: giữ một HTML cho mỗi URL, làm mỗi trang nhẹ đi

Vài nghìn file HTML tĩnh không tốn chi phí:
- Cloudflare phục vụ file tĩnh miễn phí và không tính quota Workers.
- Upload chỉ gửi những file đổi nội dung.

Vấn đề thật là phần lặp lại trong từng trang. Nó làm build chậm và upload nặng.

Giữ prerender từng trang thì giữ được:
- SEO của trang function, loại trang được tìm nhiều nhất (ví dụ "defeatscript addbutton").
- Preview đúng tiêu đề và mô tả khi dán link vào Discord hay Facebook.
- Nội dung hiện ngay khi mở trang, không phải chờ JS.
- URL, `llms.txt` và `llms.mdx/*.md` giữ nguyên, nên DefeatMCP không bị ảnh hưởng.

### Việc cần làm

| # | Việc | File | Tác dụng ước tính |
|---|---|---|---|
| 1 | Xoá file `.data` không dùng tới sau khi build | `scripts/prune.mjs`, `package.json` | Bớt 3621 file (8056 → khoảng 4400) |
| 2 | Chỉ dựng lớp glow ở footer sau lần rê chuột đầu tiên | `packages/ui/src/components/wordmark-glow.tsx` | Bớt khoảng 27 KB mỗi trang |
| 3 | Icon mũi tên trong sidebar dùng chung một `<symbol>` SVG, mỗi chỗ chỉ còn `<use>` | `src/components/sidebar.tsx` | Bớt khoảng 20 KB mỗi trang |
| 4 | Gom chuỗi class lặp lại của dòng sidebar (`ROW` và các biến thể) thành class CSS trong `app.css` | `src/components/sidebar.tsx`, `src/app/app.css` | Bớt khoảng 40–50 KB mỗi trang |
| 5 | Rà các SVG và phần lặp còn lại trong header, footer và aside; icon nào lặp thì dùng chung `<symbol>` | `src/components/*`, `packages/ui/src/components/*` | Bớt thêm vài chục KB mỗi trang |

Mục tiêu:
- Mỗi trang còn khoảng 30–45 KB.
- Tổng HTML còn khoảng 60–80 MB.
- Build nhanh hơn vì mỗi trang render ít phần tử hơn.

Các số này là ước tính. Đo lại sau khi làm xong.

### Tình trạng

- Việc 1 và 2 đã làm ở máy, chưa commit.
  - `prune.mjs` đã chạy thử và xoá 3621 file.
  - Thay đổi ở `wordmark-glow.tsx` chưa format và chưa xem bằng mắt.
- Việc 3, 4 và 5 chưa làm.
- Vì `wordmark-glow.tsx` và `logo-intro.tsx` nằm trong `packages/ui`, sau khi làm xong phải deploy lại cả help và io.

### Kiểm tra trước khi deploy

- Đo lại: số file, dung lượng HTML, kích thước trang `addbutton` và thời gian build.
- Xem bằng mắt, cả sáng lẫn tối, trên desktop và mobile:
  - sidebar: mở và đóng thư mục, mục đang chọn;
  - footer: glow khi rê chuột;
  - trang 404.
- Chuyển trang phía client giữa guide, function, event và enum. Không được có request `.data` nào trả 404.
- `node scripts/check-mdx.mjs content` và `npm run typecheck` đều sạch.
- `llms.txt`, `llms.mdx/*.md`, `sitemap.xml` và `/api/search` vẫn trả 200.

## Phương án thay thế: một khung HTML dùng chung cho trang reference

- Chỉ prerender khoảng 135 trang guide và trang chủ.
- Dùng `_redirects` để mọi URL `/:pkg/functions/*`, `/:pkg/events/*`, `/:pkg/enums/*` trả về `__spa-fallback.html`. Client đọc chunk JSON có sẵn để hiện nội dung.

Được:
- HTML từ 1884 xuống khoảng 140 file, khoảng 20 MB.
- Build ước tính 1–1,5 phút, chưa đo.

Mất:
- Trang function không có nội dung trong HTML. Google vẫn index nhưng chậm hơn và kém chắc chắn hơn.
- Preview link và các bot không chạy JS chỉ thấy tiêu đề chung của site.
- Mở lần đầu chậm một nhịp, vì phải tải JS và JSON rồi mới hiện nội dung.
- Tên hàm không tồn tại trả 200 rồi mới hiện 404 trên trang, không còn là 404 thật.

Chỉ nên chọn cách này nếu build nhanh và ít file quan trọng hơn SEO của trang function.

## Các phương án đã loại

- **Gộp mỗi module thành một trang có anchor:** URL thay đổi, làm hỏng `docsPath` của DefeatMCP (dạng `defeatscript/functions/sendmessage`) và các link cũ.
- **Render từng request bằng Worker:** tốn quota Workers (100.000 request mỗi ngày, dùng chung cả tài khoản). Đây chính là lý do defeat.vn bị lỗi 1027 hôm 20/12/2026.
