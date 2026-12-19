# Docs: còn thiếu so với DefeatScript 1.8.0

DefeatScript 1.8.0 (đã có trên npm) thêm các component mới của Discord (changelog ngày 17/12/2026):

- `$addCollapsible` và `$addCollapsibleItem`
- `$addOverflowMenu`, `$addMenuGroup` và `$addMenuItem`, cùng `$isMenuItem`
- `$addColorPicker`
- tham số `size` của `$addThumbnail`
- enum `ThumbnailSize` và `MenuActionItemStyle`

## Đã cập nhật trong repo (đã push, CHƯA deploy)

- `reference/descriptions/defeatscript/component.json`: mô tả 6 hàm mới, `size` của `$addThumbnail`, `$addColorPicker` trong `$addLabel`.
- `reference/descriptions/defeatscript/interaction.json`: `$isMenuItem`, `$input` trả màu dạng `#rrggbb`.
- `content/defeatscript/guide/components.mdx`:
  - các mục Collapsibles, Overflow menus, Thumbnail sizes;
  - Color Picker trong phần Modals;
  - bảng hàm V2;
  - bảng giới hạn.
- `content/defeatscript/guide/upgrading.mdx`: lịch sử phiên bản 1.6.0, 1.7.0, 1.7.1, 1.8.0 (trước đó chỉ ghi đến 1.5.1).
- `reference/data/defeatscript.json` và `reference/outputs.json`: đã sinh lại (1227 hàm).

## Chưa làm

- [ ] Xem ví dụ đang cho kết quả lệch: `bun scripts/examples.ts B:/Development/Defeat` ra 1 mismatch và 1 skipped ở defeatscript. Chưa rõ là ví dụ nào, có liên quan đến các hàm mới không.
- [ ] Deploy: chạy `npm run deploy` trong `apps/docs`, rồi kiểm tra trên docs.defeat.vn:
  - `/defeatscript/functions/addcollapsible`, `addcollapsibleitem`, `addoverflowmenu`, `addmenugroup`, `addmenuitem`, `addcolorpicker`, `ismenuitem`
  - `/defeatscript/guide/components#collapsibles`
  - `/llms.txt` và `llms-full.txt` có tên các hàm mới
  - số hàm trên trang chủ
- [ ] Trang enum: kiểm tra `ThumbnailSize` và `MenuActionItemStyle` hiện đúng trên trang Enums.
- [ ] `guide/interactions.mdx`: chưa nhắc rằng bấm item của overflow menu chạy lệnh `interactionCreate` giống nút, và chưa liệt kê `$isMenuItem` trong bảng các hàm `$is...`.
- [ ] `guide/components.mdx`, mục "Editing the components of a sent message": chưa có bản `...To` / `...Of` cho collapsible và overflow menu. DefeatScript cũng chưa có các hàm này, chỉ `$disableComponentsOf` và `$deleteComponentFrom` là tác động được vào chúng.
- [ ] DefeatStudio: chưa hỗ trợ các component mới (đang làm dở, chưa push). Khi Studio phát hành thì cập nhật các trang `content/defeat-studio/guide` (designer, preview, playground) và chụp lại ảnh. Không ghép nhiều ảnh vào một.
- [ ] DefeatLSP: chưa phát hành bản mang DefeatScript 1.8.0. Khi phát hành thì thêm vào lịch sử phiên bản trong docs LSP.
- [ ] DefeatMCP: khi sim mới ra, kiểm tra `simulate` với các component mới và ghi chú trong docs MCP nếu cần.
