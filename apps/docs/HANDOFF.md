# Docs: việc đã làm / chưa làm (16/12/2026)

## Bối cảnh quan trọng
- Chuẩn để viết docs là **bản trên npm**: `@bydefeat/defeatscript` 1.0.2, `@bydefeat/defeat.db` 1.0.1, `@bydefeat/defeat.canvas` 1.0.1 (LGPL-3.0-or-later).
- 4 repo trong `B:\Development\Defeat` đã `git pull` lên bản mới nhất (khớp npm). DefeatScript đã `bun run build`; DefeatDB/DefeatCanvas/DefeatLSP đã `bun install --force` (chúng link `file:../DefeatScript`).
- Lượt soát đầu tiên đọc nhầm checkout CŨ (chậm ~70 commit) nên đã xoá nhầm sandbox, tier admin, `$lastError`, collectors, `$paginate`, giới hạn, network policy... Phần đó **đã hoàn tác**: `content/` và `reference/descriptions/` được khôi phục về commit `b0e6b5f` (bản gốc, viết cho code mới).

## Đã xong
- `reference/data/*.json` sinh lại từ source mới bằng `bun scripts/data.ts B:/Development/Defeat` (+ `npx vp fmt reference/data/*.json`): 1186 + 92 + 112 hàm, 86 event, 96 enum, khớp npm.
- `reference/outputs.json`: kiểu Output của mọi hàm, đọc từ kiểu trả về của `run` (`scripts/outputs.mjs`, cần TypeScript 5/6: `TS=<path typescript> node scripts/outputs.mjs B:/Development/Defeat`).
- Trang hàm: Output chip, Guide (đoạn văn + Discord chat preview), Guide cũng hiện ở trang Event (`reference/guides/<pkg>/*.json`, generator đã đọc).
- Hover: thẻ hàm khi hover `$tên`, thẻ tham số khi hover argument trong Usage và **trong code block** (`src/components/fn-hovercard.tsx`, thân thẻ dùng chung ở `src/components/arg-info.tsx`).
- Chip type dùng Badge thường (không đậm), chip Usage màu xám, kind hiển thị nguyên gốc (`string`, `bool`…).
- Đổi `reference/descriptions-en` → `reference/descriptions`; cập nhật `scripts/reference.mjs`, `reference/README.md`, README gốc.
- `scripts/check-mdx.mjs` chấp nhận CRLF. Badge/callout Admin, câu Unsafe có sandbox, "sandbox mode" trong catalog: đã khôi phục.
- Memory: luôn `git pull` 4 repo Defeat trước khi dùng làm chuẩn.

## Tiến độ phiên tiếp (16/12/2026)
- Docs home (`/`) dùng `SiteHeader` giống io/help; đã deploy docs/main/io/help. Help prerender phải để `concurrency: 1` (index search 5 MB bị timeout 10s của React Router).
- Đợt 1 (đang chạy): 7 agent soát guide + description DefeatScript theo `guide-brief-v2.md`:
  B1 array,string,math,number,json,condition,control,variable,vars · B2 time,crypto,buffer,formatting,logging,extra,system,unsafe,file,http,websocket,limiter,cooldown,quota · B3 guild,audit,automod,invite,entitlement · B4 channel,webhook,voice,soundboard,poll,reaction · B5 message,embed,component,collector,mention,lookup · B6 member,role,user,emoji,sticker · B7 interaction,bot,state,command,event.
- Đợt 2 (đang chạy song song): guide events (defeatscript-events), defeat-db, defeat-canvas + 4 batch MDX (`mdx-brief-v2.md`): DefeatScript A (cli…interactions), DefeatScript B (messages-and-embeds…without-discord), DefeatDB, Canvas+LSP.

## Chưa xong
1. **Guides (`reference/guides/`) chưa kiểm lại với code mới.** Chúng được viết + chạy ví dụ trên code CŨ, nên có câu sai kiểu "không có sandbox/giới hạn/`$lastError`". Cần: soát từng câu, chạy lại mọi ví dụ trên code mới.
   - Brief cho agent: `C:\Users\Vani\AppData\Local\Temp\claude\s\038886160773\scratchpad\guide-brief-v2.md` (8 batch như cũ).
   - Thiếu guide cho 12 hàm vừa khôi phục: `$createComponentCollector`, `$createMessageCollector`, `$stopCollector`, `$collectorID`, `$collectedCount`, `$collectorEndReason`, `$paginate` (collector.json), `$lastError`, `$clearLastError` (extra.json), `$sandboxUsage`, `$sandboxLimit` (quota.json), `$roleManaged` (role.json).
   - `$hasExtension` trong `guides/defeatscript/bot.json` + `descriptions/defeatscript/bot.json` đang dùng tên `@bydefeat/defeatdb` (tên của code cũ): kiểm lại tên extension mà code mới đăng ký.
2. **MDX (`content/*/guide`) chưa soát với code mới.** Brief: `...\scratchpad\mdx-brief-v2.md` (4 batch: DefeatScript A/B, DefeatDB, Canvas+LSP).
3. **Đang dở do dừng giữa chừng** (chưa commit, JSON vẫn hợp lệ, cần xem lại diff):
   - MDX: `defeat-lsp/guide/{faq,features,index,quick-fixes-and-codes,settings}.mdx`, `defeatscript/guide/{control-flow,errors,extensions,syntax,variables}.mdx`.
   - JSON: `descriptions/defeatscript/{emoji,state}.json`, `guides/defeatscript/{array,emoji,guild,http,math,webhook,websocket}.json`.
4. **Dọn dẹp:** xoá file runner tạm `B:\Development\Defeat\DefeatScript\test\_docs-try.test.ts` khi xong (repo Defeat phải sạch).
5. **Sau cùng:** `node scripts/reference.mjs`, kiểm độ phủ (mọi hàm/event có description + guide có ví dụ), `node scripts/check-mdx.mjs content`, kiểm link nội bộ, `npx tsc --noEmit`, restart dev server docs (5175) vì glob MDX bị cũ.
6. **Chưa làm / tuỳ chọn:** audit over-engineering (`/ponytail-audit`) mới chạy một phần (sơ bộ: ~33 component không dùng trong `packages/ui`, `packages/ui/src/lib/utils.ts` không ai import, vài file trùng giữa apps: `tone.ts`, `tree.ts`, `headers.ts`, `robots.ts`). Lỗi prerender `/_.data` timeout có từ trước, chưa sửa.

## Công cụ
- Runner chạy ví dụ (fake Discord): trong `B:\Development\Defeat\DefeatScript`:
  `DS_CODE='<code>' DS_MSG='!t args' bun test test/_docs-try.test.ts 2>&1 | grep -E "REPLY|ERROR"` (`DS_UNSAFE=1` cho hàm unsafe).
- Runner phong phú hơn (guild fixture, REST giả, event, DefeatDB, canvas) trong scratchpad: `run\`, `mine\`, `msgfork\`, `itry\`, `b5\`, `dbtry\`, `cv\`, `me\` (viết cho code cũ, cần kiểm lại).
