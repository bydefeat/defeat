# Dữ liệu tra cứu

Các trang tra cứu (mỗi hàm, event, enum một trang, cho cả hai ngôn ngữ) trong `content/<vi|en>/<gói>/{functions,events,enums}/` được sinh bởi `scripts/reference.mjs` mỗi lần `dev`, `build` hoặc `npm run reference`, và không được commit.

- `data/<gói>.json`: danh sách hàm do chính gói báo ra (tên, module, tier, kiểu từng tham số, giá trị enum). Cập nhật mỗi khi gói ra bản mới.
- `descriptions/<gói>/*.json` (tiếng Việt) và `descriptions-en/<gói>/*.json` (tiếng Anh, cùng khoá và cùng tên tham số): mô tả, viết tay: `{ "$tenHam": { "description", "args": [{ "name", "description" }], "returns", "example" } }`. `descriptions/defeatscript-events/events.json` mô tả các event.

Sau khi sửa, xem lại bằng `npm run dev` hoặc chạy trong `apps/docs`:

```sh
npm run reference
```

## Cập nhật `data/` khi gói ra bản mới

Cài bản mới vào một thư mục tạm rồi xuất danh sách hàm:

```sh
mkdir -p /tmp/defeat-ref && cd /tmp/defeat-ref
npm init -y >/dev/null
npm install @bydefeat/defeatscript @bydefeat/defeat.db @bydefeat/defeat.canvas
npx defeat docs --out data-defeatscript.json
node --input-type=module -e '
import { writeFileSync } from "node:fs"
import { defeatDB } from "@bydefeat/defeat.db"
import { defeatCanvas } from "@bydefeat/defeat.canvas"
const shape = (f) => ({ name: f.name, tier: f.tier ?? "safe", args: (f.args ?? []).map((a) => ({ kind: a.kind, optional: !!a.isOptional, rest: !!a.isRest, values: a.values })) })
writeFileSync("data-defeat-db.json", JSON.stringify(defeatDB({ path: ":memory:" }).functions.map(shape)))
writeFileSync("data-defeat-canvas.json", JSON.stringify(defeatCanvas().functions.map(shape)))
'
```

Chép kết quả vào `data/`: tệp của DefeatScript giữ nguyên dạng `defeat docs` (`functions`, `events`, `enums`) và thêm `package`, `version`; hai tệp còn lại có dạng `{ "package", "version", "functions": [...] }`. Hàm mới chưa có mô tả vẫn hiện trên trang, chỉ thiếu phần mô tả.
