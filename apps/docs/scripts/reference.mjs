// Generates the reference of each package in every language as JSON, loaded by the reference route
// on demand: one chunk per function module, one for the events and one for the enums of a package,
// plus the shared sidebar data. Runs before dev and build (the output is not committed).
//
// Inputs:
// - reference/data/<package>.json: what the package reports about itself (see reference/README.md).
// - reference/descriptions/<package>/*.json (Vietnamese) and reference/descriptions-en/<package>/*.json
//   (English): { "$name": { "description", "args": [{ "name", "description" }], "returns", "example" } };
//   <package>-events holds { "event": { "description" } }.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const LANGS = ["vi", "en"];

function descriptions(lang, pkg) {
  const dir = join(root, lang === "vi" ? "reference/descriptions" : "reference/descriptions-en", pkg);
  const out = {};
  let files = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  } catch {}
  for (const f of files.toSorted((a, b) => a.localeCompare(b))) Object.assign(out, read(join(dir, f)));
  return out;
}

const write = (path, text) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
};
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const firstSentence = (text) => (text ? (text.match(/^.*?[.!?](\s|$)/)?.[0] ?? text).trim() : "");
const slug = (name) => name.replace(/^\$/, "").toLowerCase();

const MODULES = {
  array: ["Mảng", "Arrays"],
  string: ["Văn bản", "Strings"],
  control: ["Điều khiển", "Control flow"],
  time: ["Thời gian", "Time"],
  file: ["Tệp", "Files"],
  math: ["Toán học", "Math"],
  crypto: ["Mã hoá", "Crypto"],
  number: ["Số", "Numbers"],
  json: ["JSON", "JSON"],
  system: ["Hệ thống", "System"],
  http: ["HTTP", "HTTP"],
  vars: ["Biến cục bộ", "Local variables"],
  buffer: ["Buffer", "Buffers"],
  formatting: ["Định dạng", "Formatting"],
  condition: ["Điều kiện", "Conditions"],
  websocket: ["WebSocket", "WebSocket"],
  logging: ["Ghi log", "Logging"],
  guild: ["Máy chủ (guild)", "Guilds"],
  channel: ["Kênh", "Channels"],
  component: ["Component", "Components"],
  message: ["Tin nhắn", "Messages"],
  member: ["Thành viên", "Members"],
  interaction: ["Interaction", "Interactions"],
  bot: ["Bot", "Bot"],
  state: ["Trạng thái chạy", "Run state"],
  role: ["Role", "Roles"],
  user: ["Người dùng", "Users"],
  emoji: ["Emoji", "Emojis"],
  automod: ["AutoMod", "AutoMod"],
  sticker: ["Sticker", "Stickers"],
  extra: ["Khác", "Extra"],
  mention: ["Mention", "Mentions"],
  entitlement: ["Entitlement", "Entitlements"],
  unsafe: ["Unsafe", "Unsafe"],
  cooldown: ["Cooldown", "Cooldowns"],
  soundboard: ["Soundboard", "Soundboard"],
  embed: ["Embed", "Embeds"],
  lookup: ["Tra cứu", "Lookup"],
  voice: ["Voice", "Voice"],
  webhook: ["Webhook", "Webhooks"],
  poll: ["Poll", "Polls"],
  variable: ["Biến lưu trữ", "Stored variables"],
  collector: ["Collector", "Collectors"],
  limiter: ["Giới hạn", "Limiters"],
  event: ["Event", "Events"],
  command: ["Lệnh", "Commands"],
  invite: ["Lời mời", "Invites"],
  reaction: ["Reaction", "Reactions"],
  audit: ["Audit log", "Audit log"],
  quota: ["Quota", "Quota"],
};
const moduleTitle = (lang, m) => MODULES[m]?.[lang === "vi" ? 0 : 1] ?? m;

const PACKAGES = [
  {
    slug: "defeatscript",
    title: "DefeatScript",
    npm: "@bydefeat/defeatscript",
    repo: "DefeatScript",
    data: "defeatscript",
    source: (f) => (f.source === "core" ? `src/core/stdlib/${f.module}.ts` : `src/discord/modules/${f.module}`),
  },
  {
    slug: "defeat-db",
    title: "DefeatDB",
    npm: "@bydefeat/defeat.db",
    repo: "DefeatDB",
    data: "defeat-db",
    source: () => "src/index.ts",
  },
  {
    slug: "defeat-canvas",
    title: "DefeatCanvas",
    npm: "@bydefeat/defeat.canvas",
    repo: "DefeatCanvas",
    data: "defeat-canvas",
    source: () => "src/index.ts",
  },
  { slug: "defeat-lsp", title: "DefeatLSP", npm: "@bydefeat/defeat.lsp", repo: "DefeatLSP" },
];

const github = (pkg, path) => `https://github.com/bydefeat/${pkg.repo}/${path.endsWith(".ts") ? "blob" : "tree"}/main/${path}`;

function usage(fn, d) {
  const label = (a, i) => d?.args?.[i]?.name || a.kind;
  if (fn.brackets === "none" || !fn.args.length) return fn.name;
  const call = `${fn.name}[${fn.args.map((a, i) => `${a.rest ? "..." : ""}${label(a, i)}${a.optional ? "?" : ""}`).join(";")}]`;
  return fn.brackets === "optional" ? `${fn.name}\n${call}` : call;
}

/** Enum names by their values, to link enum arguments to their enum page */
const enumByValues = (enums) => new Map(Object.entries(enums ?? {}).map(([name, values]) => [values.join("\u0000"), name]));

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
const intentNames = (bits) => INTENTS.filter((n, i) => n && bits & (2 ** i));

const NAV = { vi: {}, en: {} };
const OUT = join(root, "src/generated/ref");
rmSync(OUT, { recursive: true, force: true });

function generate(lang, pkg) {
  const nav = (NAV[lang][pkg.slug] = {});
  const dir = join(root, "content", lang, pkg.slug);
  for (const tab of ["functions", "events", "enums"]) rmSync(join(dir, tab), { recursive: true, force: true });
  write(join(dir, "meta.json"), json({ title: pkg.title, pages: ["guide"] }));
  if (!pkg.data) return;

  const out = join(OUT, lang, pkg.slug);
  const data = read(join(root, `reference/data/${pkg.data}.json`));
  const docs = descriptions(lang, pkg.data);
  const enums = enumByValues(data.enums);

  const groups = Object.entries(Object.groupBy(data.functions, (f) => f.module ?? ""))
    .map(([module, fns]) => ({ module, fns: fns.toSorted((a, b) => a.name.localeCompare(b.name)) }))
    .toSorted((a, b) => moduleTitle(lang, a.module).localeCompare(moduleTitle(lang, b.module), lang));
  for (const [i, g] of groups.entries()) {
    const chunk = {};
    for (const f of g.fns) {
      const d = docs[f.name];
      chunk[slug(f.name)] = {
        name: f.name,
        module: g.module,
        moduleTitle: g.module ? moduleTitle(lang, g.module) : undefined,
        tier: f.tier,
        source: github(pkg, pkg.source(f)),
        description: d?.description,
        summary: firstSentence(d?.description),
        usage: usage(f, d),
        optionalBrackets: f.brackets === "optional" && f.args.length > 0,
        args: f.args.map((a, i) => ({
          name: d?.args?.[i]?.name || a.kind,
          description: d?.args?.[i]?.description,
          kind: a.kind,
          enum: a.values?.length ? enums.get(a.values.join("\u0000")) : undefined,
          values: a.values?.length ? a.values : undefined,
          optional: !!a.optional,
          rest: !!a.rest,
        })),
        returns: d?.returns,
        example: d?.example,
      };
    }
    write(join(out, "functions", `${i}.json`), JSON.stringify(chunk));
  }
  write(
    join(out, "functions", "index.json"),
    JSON.stringify(
      groups.map((g) => ({
        module: g.module,
        title: g.module ? moduleTitle(lang, g.module) : "",
        fns: g.fns.map((f) => [f.name, firstSentence(docs[f.name]?.description)]),
      })),
    ),
  );
  nav.functions = groups.flatMap((g) => [...(g.module ? [`---${moduleTitle(lang, g.module)}`] : []), ...g.fns.map((f) => f.name)]);

  if (data.events?.length) {
    const eventDocs = descriptions(lang, `${pkg.data}-events`);
    const events = data.events.toSorted((a, b) => a.name.localeCompare(b.name));
    write(
      join(out, "events.json"),
      JSON.stringify(
        events.map((e) => ({
          name: e.name,
          description: eventDocs[e.name]?.description,
          summary: firstSentence(eventDocs[e.name]?.description),
          dispatch: e.dispatch,
          intents: intentNames(e.intents),
        })),
      ),
    );
    nav.events = events.map((e) => e.name);
  }

  if (data.enums && Object.keys(data.enums).length) {
    const list = Object.entries(data.enums).toSorted(([a], [b]) => a.localeCompare(b));
    write(
      join(out, "enums.json"),
      JSON.stringify(
        list.map(([name, values]) => ({
          name,
          values,
          usedBy: data.functions.filter((f) => f.args.some((a) => a.values?.join("\u0000") === values.join("\u0000"))).map((f) => f.name),
        })),
      ),
    );
    nav.enums = list.map(([n]) => n);
  }
}

const COUNTS = { vi: {}, en: {} };
const countMdx = (dir) => {
  try {
    return readdirSync(dir, { recursive: true }).filter((f) => String(f).endsWith(".mdx")).length;
  } catch {
    return 0;
  }
};

for (const lang of LANGS) {
  for (const pkg of PACKAGES) {
    generate(lang, pkg);
    const nav = NAV[lang][pkg.slug];
    const tabs = Object.values(nav);
    COUNTS[lang][pkg.slug] =
      countMdx(join(root, "content", lang, pkg.slug)) + tabs.length + tabs.flat().filter((n) => !n.startsWith("---")).length;
  }
  write(join(root, "content", lang, "meta.json"), json({ pages: PACKAGES.map((p) => p.slug) }));
}
// the sidebar of the reference tabs ([name] per page, "---Title" per module heading; the functions of the n-th
// module are in functions/<n>.json) and the number of pages of each package
write(join(root, "src/generated/nav.json"), JSON.stringify({ nav: NAV, counts: COUNTS }));
console.log("reference written");
