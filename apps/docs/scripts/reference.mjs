import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => JSON.parse(readFileSync(path, "utf8"));

function descriptions(pkg, folder = "descriptions") {
  const dir = join(root, "reference", folder, pkg);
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
const OUTPUTS = read(join(root, "reference/outputs.json"));
const slug = (name) => name.replace(/^\$/, "").toLowerCase();

const MODULES = {
  array: "Arrays",
  string: "Strings",
  control: "Control flow",
  time: "Time",
  file: "Files",
  math: "Math",
  crypto: "Crypto",
  number: "Numbers",
  json: "JSON",
  system: "System",
  http: "HTTP",
  vars: "Local variables",
  buffer: "Buffers",
  color: "Colors",
  formatting: "Formatting",
  condition: "Conditions",
  websocket: "WebSocket",
  logging: "Logging",
  guild: "Guilds",
  channel: "Channels",
  component: "Components",
  message: "Messages",
  member: "Members",
  interaction: "Interactions",
  bot: "Bot",
  state: "Run state",
  role: "Roles",
  user: "Users",
  emoji: "Emojis",
  automod: "AutoMod",
  sticker: "Stickers",
  extra: "Extra",
  mention: "Mentions",
  entitlement: "Entitlements",
  unsafe: "Unsafe",
  cooldown: "Cooldowns",
  soundboard: "Soundboard",
  embed: "Embeds",
  lookup: "Lookup",
  voice: "Voice",
  webhook: "Webhooks",
  poll: "Polls",
  variable: "Stored variables",
  collector: "Collectors",
  limiter: "Limiters",
  event: "Events",
  command: "Commands",
  invite: "Invites",
  reaction: "Reactions",
  audit: "Audit log",
  quota: "Quota",
  i18n: "Translations",
};
const moduleTitle = (m) => MODULES[m] ?? m;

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
  {
    slug: "defeat-music",
    title: "DefeatMusic",
    npm: "@bydefeat/defeat.music",
    repo: "DefeatMusic",
    data: "defeat-music",
    source: () => "src/index.ts",
  },
  {
    slug: "defeat-linked",
    title: "DefeatLinked",
    npm: "@bydefeat/defeat.linked",
    repo: "DefeatLinked",
    data: "defeat-linked",
    source: () => "src/index.ts",
  },
  {
    slug: "defeat-minecraft",
    title: "DefeatMinecraft",
    npm: "@bydefeat/defeat.minecraft",
    repo: "DefeatMinecraft",
    data: "defeat-minecraft",
    source: () => "src/index.ts",
  },
  {
    slug: "defeat-giveaways",
    title: "DefeatGiveaways",
    npm: "@bydefeat/defeat.giveaways",
    repo: "DefeatGiveaways",
    data: "defeat-giveaways",
    source: () => "src/index.ts",
  },
  {
    slug: "defeat-topgg",
    title: "DefeatTopgg",
    npm: "@bydefeat/defeat.topgg",
    repo: "DefeatTopgg",
    data: "defeat-topgg",
    source: () => "src/index.ts",
  },
  { slug: "defeat-lsp", title: "DefeatLSP", npm: "@bydefeat/defeat.lsp", repo: "DefeatLSP" },
  { slug: "defeat-mcp", title: "DefeatMCP", npm: "@bydefeat/defeat.mcp", repo: "DefeatMCP" },
  { slug: "defeat-studio", title: "DefeatStudio", npm: "@bydefeat/defeat.studio", repo: "DefeatStudio" },
];

const github = (pkg, path) => `https://github.com/bydefeat/${pkg.repo}/${path.endsWith(".ts") ? "blob" : "tree"}/main/${path}`;

function usage(fn, d) {
  const label = (a, i) => d?.args?.[i]?.name || a.kind;
  if (fn.brackets === "none" || !fn.args.length) return fn.name;
  const call = `${fn.name}[${fn.args.map((a, i) => `${a.rest ? "..." : ""}${label(a, i)}${a.optional ? "?" : ""}`).join(";")}]`;
  return fn.brackets === "optional" ? `${fn.name}\n${call}` : call;
}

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

const NAV = {};
const OUT = join(root, "src/generated/ref");
rmSync(OUT, { recursive: true, force: true });

function generate(pkg) {
  const nav = (NAV[pkg.slug] = {});
  const dir = join(root, "content", pkg.slug);
  for (const tab of ["functions", "events", "enums"]) rmSync(join(dir, tab), { recursive: true, force: true });
  write(join(dir, "meta.json"), json({ title: pkg.title, pages: ["guide"] }));
  if (!pkg.data) return;

  const out = join(OUT, pkg.slug);
  const data = read(join(root, `reference/data/${pkg.data}.json`));
  const docs = descriptions(pkg.data);
  const guides = descriptions(pkg.data, "guides");
  const enums = enumByValues(data.enums);

  const groups = Object.entries(Object.groupBy(data.functions, (f) => f.module ?? ""))
    .map(([module, fns]) => ({ module, fns: fns.toSorted((a, b) => a.name.localeCompare(b.name)) }))
    .toSorted((a, b) => moduleTitle(a.module).localeCompare(moduleTitle(b.module)));
  for (const [i, g] of groups.entries()) {
    const chunk = {};
    for (const f of g.fns) {
      const d = docs[f.name];
      chunk[slug(f.name)] = {
        name: f.name,
        module: g.module,
        moduleTitle: g.module ? moduleTitle(g.module) : undefined,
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
        output: d?.output ?? OUTPUTS[pkg.data]?.[f.name],
        guide: guides[f.name] ?? d?.guide,
      };
    }
    write(join(out, "functions", `${i}.json`), JSON.stringify(chunk));
  }
  write(
    join(out, "functions", "index.json"),
    JSON.stringify(
      groups.map((g) => ({
        module: g.module,
        title: g.module ? moduleTitle(g.module) : "",
        fns: g.fns.map((f) => [f.name, firstSentence(docs[f.name]?.description)]),
      })),
    ),
  );
  nav.functions = groups.flatMap((g) => [...(g.module ? [`---${moduleTitle(g.module)}`] : []), ...g.fns.map((f) => f.name)]);

  if (data.events?.length) {
    const eventDocs = descriptions(`${pkg.data}-events`);
    const eventGuides = descriptions(`${pkg.data}-events`, "guides");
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
          guide: eventGuides[e.name],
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

const COUNTS = {};
const countMdx = (dir) => {
  try {
    return readdirSync(dir, { recursive: true }).filter((f) => String(f).endsWith(".mdx")).length;
  } catch {
    return 0;
  }
};

for (const pkg of PACKAGES) {
  generate(pkg);
  const tabs = Object.values(NAV[pkg.slug]);
  COUNTS[pkg.slug] = countMdx(join(root, "content", pkg.slug)) + tabs.length + tabs.flat().filter((n) => !n.startsWith("---")).length;
}
write(join(root, "content", "meta.json"), json({ pages: PACKAGES.map((p) => p.slug) }));
write(join(root, "src/generated/nav.json"), JSON.stringify({ nav: NAV, counts: COUNTS }));
console.log("reference written");
