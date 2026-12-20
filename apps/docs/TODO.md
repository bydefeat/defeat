# Docs: còn thiếu so với DefeatScript 1.8.0 và DefeatStudio 1.3.0

DefeatScript 1.8.0 (đã có trên npm) thêm các component mới của Discord (changelog ngày 17/12/2026):

- `$addCollapsible` và `$addCollapsibleItem`
- `$addOverflowMenu`, `$addMenuGroup` và `$addMenuItem`, cùng `$isMenuItem`
- `$addColorPicker`
- tham số `size` của `$addThumbnail`

DefeatStudio 1.3.0 (studio 1.3.0, sim 1.3.0, preview 1.1.0) hỗ trợ các component này trong designer, preview và sim. Bản này đã commit ở máy nhưng chưa push, nên chưa phát hành.

## Đã cập nhật trong repo

- Mô tả 7 hàm mới, cùng `$addThumbnail`, `$input` và `$addLabel`.
- `guide/components.mdx`:
  - các mục Collapsibles, Overflow menus, Thumbnail sizes;
  - Color Picker trong phần Modals;
  - bảng giới hạn.
- `guide/interactions.mdx`: bấm item của overflow menu chạy lệnh `interactionCreate`, và có `$isMenuItem` trong bảng các hàm `$is...`.
- `guide/upgrading.mdx`: lịch sử phiên bản từ 1.6.0 đến 1.8.0.
- Ví dụ `$version` đã sửa kết quả thành 1.8.0. Đây là ví dụ lệch duy nhất, không liên quan đến các hàm mới.
- Docs Studio:
  - `designer.mdx`: collapsible, overflow menu, size thumbnail, color picker;
  - `file-formats.mdx`: type 24, 25, 26 và 28, trường `size`;
  - `packages.mdx`: preview hỗ trợ `colorPicker`.
- Đã kiểm tra: trang Enums có `ThumbnailSize` và `MenuActionItemStyle`.

## Chưa làm

- [ ] Deploy: chạy `npm run deploy` trong `apps/docs`, rồi kiểm tra trên docs.defeat.vn:
  - `/defeatscript/functions/addcollapsible`, `addoverflowmenu`, `addmenuitem`, `addcolorpicker`, `ismenuitem`
  - `/defeatscript/guide/components#collapsibles`
  - `/defeat-studio/guide/designer`
  - `llms.txt`
- [ ] Ảnh chụp Studio (component `<Shot>`) cho collapsible, overflow menu đang mở, modal có color picker và các size thumbnail, cả sáng lẫn tối, mỗi trạng thái một ảnh riêng. Làm sau khi Studio 1.3.0 được phát hành.
- [ ] Ví dụ `$symlink` bị bỏ qua khi chạy `scripts/examples.ts` trên Windows: cần bật Developer Mode hoặc chạy trên Linux. Không phải lỗi.
- [ ] DefeatLSP: chưa phát hành bản mang DefeatScript 1.8.0. Khi phát hành thì thêm vào lịch sử phiên bản trong docs LSP.
