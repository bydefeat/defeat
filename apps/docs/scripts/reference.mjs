// Generates the reference pages (functions, events, enums) of each package from the snapshots in
// reference/data and the descriptions in reference/descriptions. Run with `npm run reference` in
// apps/docs after changing either; the generated .mdx files are committed.
//
// reference/data/<package>.json is what the package itself reports: `defeat docs` for DefeatScript,
// the extension's `functions` for DefeatDB and DefeatCanvas (see reference/README.md).
// reference/descriptions/<package>/*.json maps a function name to
// { "description": "...", "args": [{ "name": "...", "description": "..." }], "returns": "...", "example": "..." }.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => JSON.parse(readFileSync(path, "utf8"));

function descriptions(pkg) {
  const dir = join(root, "reference/descriptions", pkg);
  const out = {};
  let files = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  } catch {}
  for (const f of files.toSorted((a, b) => a.localeCompare(b))) Object.assign(out, read(join(dir, f)));
  return out;
}

const KIND = {
  string: "văn bản",
  number: "số",
  boolean: "boolean",
  bigint: "số nguyên lớn",
  json: "JSON",
  any: "bất kỳ",
  enum: "enum",
  time: "thời lượng",
  color: "màu",
  source: "mã nguồn",
  lazy: "mã (chạy sau)",
  lazyExpr: "điều kiện",
  condition: "điều kiện",
};

const kindName = (a) => KIND[a.kind] ?? a.kind;
const argLabel = (a, d, i) => d?.args?.[i]?.name || a.kind;

/** `$fn[a;b?;...c]`, as written in a script */
function signature(fn, d) {
  if (fn.brackets === "none" || !fn.args.length) return fn.name;
  const parts = fn.args.map((a, i) => `${a.rest ? "..." : ""}${argLabel(a, d, i)}${a.optional ? "?" : ""}`);
  const call = `${fn.name}[${parts.join(";")}]`;
  return fn.brackets === "optional" ? `${fn.name}\n${call}` : call;
}

/** Escapes what MDX reads as JSX or expressions, outside inline code spans only: inside them it is literal. */
const mdx = (text) =>
  String(text ?? "")
    .split(/(`[^`]*`)/)
    .map((part, i) => (i % 2 ? part : part.replaceAll("{", "\\{").replaceAll("}", "\\}").replaceAll("<", "&lt;")))
    .join("");

/** A table cell: one line, `|` escaped everywhere (also in code, as GFM tables need) */
const cell = (text) => mdx(String(text ?? "").replaceAll("\n", " ")).replaceAll("|", "\\|");

const prose = (text) => mdx(text);

const TIER = {
  unsafe:
    "> **Unsafe:** chạm vào máy chủ chạy bot (tệp, tiến trình, mã JavaScript). Chỉ dùng được khi client bật `allowUnsafe`, và luôn bị từ chối dưới `sandbox`.",
  admin: "> **Admin:** tác động lên toàn bộ bot (hồ sơ, trạng thái, lệnh toàn cục...). Bị từ chối khi bật `sandbox`.",
};

function functionSection(fn, d) {
  const lines = [`## ${fn.name}`, ""];
  if (d?.description) lines.push(prose(d.description), "");
  if (TIER[fn.tier]) lines.push(TIER[fn.tier], "");
  lines.push("```", signature(fn, d), "```", "");
  if (fn.args.length) {
    lines.push("| # | Tham số | Kiểu | Bắt buộc | Mô tả |", "| --- | --- | --- | --- | --- |");
    fn.args.forEach((a, i) => {
      const arg = d?.args?.[i];
      const values = a.values?.length ? ` Một trong: ${a.values.map((v) => `\`${v}\``).join(", ")}.` : "";
      lines.push(
        `| ${i + 1} | \`${cell(argLabel(a, d, i))}\` | ${kindName(a)}${a.rest ? " (lặp lại)" : ""} | ${a.optional ? "Không" : "Có"} | ${cell((arg?.description ?? "") + values)} |`,
      );
    });
    lines.push("");
  }
  if (fn.brackets === "optional" && fn.args.length)
    lines.push("Dấu ngoặc là tuỳ chọn: viết không có `[...]` để dùng giá trị mặc định.", "");
  if (d?.returns) lines.push(`**Trả về:** ${prose(d.returns)}`, "");
  if (d?.example) lines.push("**Ví dụ:**", "", "```", d.example, "```", "");
  return lines.join("\n");
}

function page({ title, description, intro, functions, docs }) {
  const body = [
    "---",
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    "---",
    "",
    "{/* Trang này được sinh bởi scripts/reference.mjs. Đừng sửa tay: sửa reference/descriptions rồi chạy npm run reference. */}",
    "",
  ];
  if (intro) body.push(intro, "");
  body.push(
    "| Hàm | Mô tả |",
    "| --- | --- |",
    ...functions.map((f) => `| [\`${f.name}\`](#${f.name.slice(1).toLowerCase()}) | ${cell(firstSentence(docs[f.name]?.description))} |`),
    "",
  );
  for (const f of functions) body.push(functionSection(f, docs[f.name]));
  return `${body.join("\n").trimEnd()}\n`;
}

const firstSentence = (text) => (text ? (text.match(/^.*?[.!?](\s|$)/)?.[0] ?? text).trim() : "");

const write = (path, text) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
};

const MODULES = {
  array: ["Mảng", "Tạo, đọc và biến đổi mảng."],
  string: ["Văn bản", "Cắt, ghép, tìm kiếm và định dạng văn bản."],
  control: ["Điều khiển", "Rẽ nhánh, vòng lặp, xử lý lỗi, hàm cục bộ và chạy song song."],
  time: ["Thời gian", "Ngày giờ, thời lượng, hẹn giờ và chờ."],
  file: ["Tệp", "Đọc và ghi tệp trên máy chủ chạy bot."],
  math: ["Toán học", "Phép tính, làm tròn, số ngẫu nhiên và số nguyên lớn."],
  crypto: ["Mã hoá", "Hash, HMAC, mã hoá, base64 và UUID."],
  number: ["Số", "Kiểm tra, chuyển đổi và định dạng số."],
  json: ["JSON", "Đọc, sửa và tạo JSON."],
  system: ["Hệ thống", "Thông tin tiến trình, bộ nhớ và môi trường chạy."],
  http: ["HTTP", "Gọi API bên ngoài, có kiểm tra địa chỉ mạng."],
  vars: ["Biến", "Biến cục bộ của một lần chạy."],
  buffer: ["Buffer", "Dữ liệu nhị phân."],
  formatting: ["Định dạng", "Định dạng số, thời gian và văn bản."],
  condition: ["Điều kiện", "So sánh và kiểm tra điều kiện."],
  websocket: ["WebSocket", "Kết nối WebSocket ra ngoài."],
  logging: ["Ghi log", "In ra console của bot."],
  guild: ["Máy chủ (guild)", "Thông tin, cài đặt, sự kiện, lời mời và quản lý máy chủ."],
  channel: ["Kênh", "Tạo, sửa, đọc kênh, thread và quyền."],
  component: ["Component", "Nút, menu chọn, modal và Components V2."],
  message: ["Tin nhắn", "Gửi, sửa, xoá, ghim, trả lời và đọc tin nhắn."],
  member: ["Thành viên", "Thông tin thành viên, role, timeout, ban, kick."],
  interaction: ["Interaction", "Trả lời slash command, nút, menu và modal."],
  bot: ["Bot", "Thông tin, trạng thái và hồ sơ của bot."],
  state: ["Trạng thái chạy", "Thông tin về lần chạy hiện tại: tác giả, kênh, tham số."],
  role: ["Role", "Tạo, sửa, xoá và đọc role."],
  user: ["Người dùng", "Thông tin người dùng Discord."],
  emoji: ["Emoji", "Emoji của máy chủ và của ứng dụng."],
  automod: ["AutoMod", "Luật tự kiểm duyệt của máy chủ."],
  sticker: ["Sticker", "Sticker của máy chủ."],
  extra: ["Khác", "Lịch hẹn, dữ liệu sự kiện và các hàm tiện ích."],
  mention: ["Mention", "Người, role và kênh được nhắc tới."],
  entitlement: ["Entitlement", "Gói trả phí, SKU và quyền lợi của ứng dụng."],
  unsafe: ["Unsafe", "Hàm chạm vào máy chủ chạy bot."],
  cooldown: ["Cooldown", "Giới hạn tần suất dùng lệnh."],
  soundboard: ["Soundboard", "Âm thanh soundboard."],
  embed: ["Embed", "Tạo và chỉnh embed."],
  lookup: ["Tra cứu", "Tìm người dùng, role, kênh theo tên hoặc ID."],
  voice: ["Voice", "Kênh thoại và phát âm thanh."],
  webhook: ["Webhook", "Tạo, sửa và gửi qua webhook."],
  poll: ["Poll", "Tạo và đọc bình chọn."],
  variable: ["Biến lưu trữ", "Biến người dùng, máy chủ, kênh lưu trong store."],
  collector: ["Collector", "Thu thập tin nhắn, click và phân trang."],
  limiter: ["Giới hạn", "Chặn lệnh theo điều kiện, quyền, kênh."],
  event: ["Event", "Event tự định nghĩa và dữ liệu event."],
  command: ["Lệnh", "Slash command và lệnh của ứng dụng."],
  invite: ["Lời mời", "Lời mời vào máy chủ."],
  reaction: ["Reaction", "Thả và đọc reaction."],
  audit: ["Audit log", "Nhật ký kiểm tra và lý do audit."],
  quota: ["Quota", "Mức dùng quota dưới sandbox."],
};

const ds = read(join(root, "reference/data/defeatscript.json"));
const dsDocs = descriptions("defeatscript");
const outDs = join(root, "content/defeatscript/reference");
rmSync(join(outDs, "functions"), { recursive: true, force: true });
const byModule = Object.groupBy(ds.functions, (f) => f.module);
const order = { core: [], discord: [] };
for (const [module, functions] of Object.entries(byModule)) {
  const source = functions[0].source;
  const [title, description] = MODULES[module] ?? [module, ""];
  order[source].push({ module, title });
  write(
    join(outDs, "functions", source, `${module}.mdx`),
    page({
      title,
      description: `${description} ${functions.length} hàm, module ${module}.`.trim(),
      functions: functions.toSorted((a, b) => a.name.localeCompare(b.name)),
      docs: dsDocs,
    }),
  );
}
for (const source of ["core", "discord"]) {
  const list = order[source].toSorted((a, b) => a.title.localeCompare(b.title, "vi"));
  write(
    join(outDs, "functions", source, "meta.json"),
    `${JSON.stringify({ title: source === "core" ? "Hàm ngôn ngữ" : "Hàm Discord", pages: list.map((m) => m.module) }, null, 2)}\n`,
  );
}
write(join(outDs, "functions", "meta.json"), `${JSON.stringify({ title: "Hàm", pages: ["core", "discord"] }, null, 2)}\n`);

const INTENTS = [
  "Guilds",
  "GuildMembers",
  "GuildModeration",
  "GuildExpressions",
  "GuildIntegrations",
  "GuildWebhooks",
  "GuildInvites",
  "GuildVoiceStates",
  "GuildPresences",
  "GuildMessages",
  "GuildMessageReactions",
  "GuildMessageTyping",
  "DirectMessages",
  "DirectMessageReactions",
  "DirectMessageTyping",
  "MessageContent",
  "GuildScheduledEvents",
  null,
  null,
  null,
  "AutoModerationConfiguration",
  "AutoModerationExecution",
  null,
  null,
  "GuildMessagePolls",
  "DirectMessagePolls",
];
const intentNames = (bits) => INTENTS.filter((n, i) => n && bits & (2 ** i)).map((n) => `\`${n}\``);
const eventDocs = descriptions("defeatscript-events");
write(
  join(outDs, "events.mdx"),
  [
    "---",
    'title: "Event"',
    `description: ${JSON.stringify(`${ds.events.length} event dùng làm type của lệnh, kèm dispatch của Discord và intent mà client tự xin.`)}`,
    "---",
    "",
    "{/* Trang này được sinh bởi scripts/reference.mjs. */}",
    "",
    "Đặt tên event vào `type` của một lệnh. Client tự xin Discord những intent mà các lệnh của nó cần, nên bạn không phải khai báo intent bằng tay.",
    "",
    "| Event | Dispatch của Discord | Intent | Mô tả |",
    "| --- | --- | --- | --- |",
    ...ds.events.map(
      (e) =>
        `| \`${e.name}\` | ${e.dispatch ? `\`${e.dispatch}\`` : "do DefeatScript tạo"} | ${intentNames(e.intents).join(", ") || "không cần"} | ${cell(eventDocs[e.name]?.description)} |`,
    ),
    "",
  ].join("\n"),
);
write(
  join(outDs, "enums.mdx"),
  [
    "---",
    'title: "Enum"',
    `description: ${JSON.stringify(`${Object.keys(ds.enums).length} enum: những giá trị một tham số kiểu enum nhận.`)}`,
    "---",
    "",
    "{/* Trang này được sinh bởi scripts/reference.mjs. */}",
    "",
    "Một tham số kiểu enum chỉ nhận các giá trị trong danh sách của nó, không phân biệt hoa thường. Giá trị sai bị báo lỗi khi bot khởi động, không phải lúc chạy.",
    "",
    ...Object.entries(ds.enums)
      .toSorted(([a], [b]) => a.localeCompare(b))
      .flatMap(([name, values]) => [`## ${name}`, "", values.map((v) => `\`${v}\``).join(" · "), ""]),
  ].join("\n"),
);

for (const [pkg, folder, title, description] of [
  ["defeat-db", "defeat-db", "Tra cứu hàm", "Mọi hàm DefeatDB thêm vào DefeatScript."],
  ["defeat-canvas", "defeat-canvas", "Tra cứu hàm", "Mọi hàm DefeatCanvas thêm vào DefeatScript."],
]) {
  const data = read(join(root, `reference/data/${pkg}.json`));
  write(
    join(root, "content", folder, "reference.mdx"),
    page({
      title,
      description: `${description} ${data.functions.length} hàm.`,
      functions: data.functions.toSorted((a, b) => a.name.localeCompare(b.name)),
      docs: descriptions(pkg),
    }),
  );
}

console.log("reference pages written");
