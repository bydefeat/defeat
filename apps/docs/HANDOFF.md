# Docs: tình trạng (16/12/2026)

## Bối cảnh
- Chuẩn để viết docs là **bản trên npm**: `@bydefeat/defeatscript` 1.0.2, `@bydefeat/defeat.db` 1.0.1, `@bydefeat/defeat.canvas` 1.0.1, `@bydefeat/defeat.lsp` 1.0.1 (LGPL-3.0-or-later).
- Trước khi dùng `B:\Development\Defeat` làm nguồn: `git pull` cả 4 repo, `bun run build` trong DefeatScript, `bun install --force` trong DefeatDB/DefeatCanvas/DefeatLSP.

## Đã xong
- `reference/data/*.json` (1186 + 92 + 112 hàm, 86 event, 96 enum) và `reference/outputs.json` sinh từ source mới (`reference/README.md` có lệnh).
- Toàn bộ guide (`reference/guides/`) và description đã soát lại với code mới, mọi ví dụ chạy lại trên fake Discord (trừ vài ví dụ không chạy được, ghi rõ trong guide). Độ phủ: 1476/1476 hàm + event có description và guide có ví dụ.
- Toàn bộ MDX (`content/*/guide`) đã soát với code mới; `check-mdx` 0 lỗi; 576 link nội bộ, 0 hỏng.
- Trang function/event/enum có nút Copy Markdown + Open (markdown ở `/llms.mdx/<pkg>/<tab>/<slug>.md`, sinh bởi `referenceMarkdown` trong `src/lib/llms.ts`, prerender từ `nav.json`).
- Docs home dùng `SiteHeader` giống io/help. Help prerender để `concurrency: 1` (index search 5 MB bị timeout 10s cố định của React Router).
- Runner tạm trong repo DefeatScript đã xoá; 4 repo Defeat sạch.

## Lỗi trong source Defeat mà agent phát hiện (docs mô tả đúng hành vi hiện tại)
- Nhiều hàm nuốt lỗi mà không ghi `$lastError`: `maybe()` trong `shared/channel.ts`, `ok()` riêng của module bot, `createRole`, `$pruneMembers`, `$createScheduledEvent`, `$findApplicationEmoji`, `$entitlementConsume`.
- Collector tạo từ prefix command: `$authorID`/`$message` trong filter là người gõ lệnh, không phải người bấm; click bị filter loại không được acknowledge.
- Cache bỏ qua `STAGE_INSTANCE_*`; `$newMember[addedRoles]` luôn trả mọi role; Lottie từ URL bị từ chối "is not an image"; `0x10` literal trong điều kiện bằng 16 nhưng text thì không; `$registerGuildApplicationCommands` trong `clientReady` có thể xoá hết lệnh vì thư mục slash chưa đọc xong.

## Còn lại (tuỳ chọn)
- Audit over-engineering (`/ponytail-audit`) mới chạy một phần: ~33 component không dùng trong `packages/ui`, `packages/ui/src/lib/utils.ts` không ai import, file trùng giữa apps (`tone.ts`, `tree.ts`, `headers.ts`, `robots.ts`).
