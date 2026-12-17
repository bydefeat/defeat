import { advance, realNow, realTimeout, resetEnv } from "./examples/env";
import { mkdirSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { deflateSync } from "node:zlib";
import { deauthorize, linkUser, oauthFetch, resetOauth } from "./fakes/discord-oauth";
import { minecraftOptions, startMinecraft, useFakeDns } from "./fakes/minecraft";
import { mojangFetch } from "./fakes/mojang";
import { api, dispatch, emit, gateway, root, send } from "./examples/rest";
import { AUDIO, OGG, voiceMessage } from "./examples/voice";
import {
  author,
  automodVariant,
  botUser,
  COMMANDS,
  ctx,
  db,
  EVENTS,
  type Fail,
  GID,
  guildCreate,
  HERE,
  member,
  messageCreate,
  type Reply,
  type Run,
  resetWorld,
  S,
  snowflake,
  storedMessage,
  userById,
  userByName,
  voiceState,
  W,
  WORLD,
} from "./examples/world";

export { WORLD };

const mcFake = await startMinecraft({ favicon: false });
useFakeDns(mcFake);

const args = process.argv.slice(2);
const flag = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const REPORT = flag("--report") ?? "C:/Users/Vani/AppData/Local/Temp/claude/s/038886160773/scratchpad/examples-report.json";
const WRITE = args.includes("--write");
const [defeat, filter = ""] = args.filter((a, i) => !a.startsWith("--") && !["--report", "--guides"].includes(args[i - 1] as string));
if (!defeat)
  throw new Error("usage: bun scripts/examples.ts <path to Defeat folder> [filter] [--write] [--report <path>] [--guides <dir>]");
const SANDBOX = join(tmpdir(), `defeat-examples-${process.pid}`);
const LINKED_METADATA = [
  { type: 2, key: "level", name: "Level", description: "Level at least" },
  { type: 7, key: "vip", name: "VIP", description: "Has VIP" },
];

type Ext = (m: Record<string, (o: unknown) => any>, port: number, options: Record<string, unknown>) => any;
const PACKAGES: Record<string, { repo: string; ext?: Ext }> = {
  defeatscript: { repo: "DefeatScript" },
  "defeat-db": { repo: "DefeatDB", ext: (m, _, o) => m.defeatDB({ path: ":memory:", ...o }) },
  "defeat-canvas": { repo: "DefeatCanvas", ext: (m, _, o) => m.defeatCanvas({ ...o }) },
  "defeat-music": { repo: "DefeatMusic", ext: (m, port, o) => m.defeatMusic({ url: `http://localhost:${port}/`, password: "pw", ...o }) },
  "defeat-linked": {
    repo: "DefeatLinked",
    ext: (m, _, o) =>
      m.defeatLinked({
        clientId: botUser.id,
        clientSecret: "secret",
        url: "https://bot.example.com/discord",
        metadata: LINKED_METADATA,
        ...o,
      }),
  },
  "defeat-minecraft": {
    repo: "DefeatMinecraft",
    ext: (m, _, o) => m.defeatMinecraft({ ...minecraftOptions(mcFake), timeout: 1500, ...o }),
  },
};

const pngOf = ([r, g, b]: number[]) => {
  const size = 128;
  const row = [0, ...Array.from({ length: size }, () => [r, g, b]).flat()];
  const chunk = (type: string, data: Buffer) => {
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length);
    out.write(type, 4);
    data.copy(out, 8);
    out.writeUInt32BE(Bun.hash.crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size);
  head.writeUInt32BE(size, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const idat = deflateSync(Buffer.from(Array.from({ length: size }, () => row).flat()));
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
};
const avatars = new Map([
  ...W.users.map((u) => [u.id, pngOf(u.color)] as const),
  [botUser.id, pngOf([88, 101, 242])],
  [GID, pngOf([79, 84, 92])],
]);
const realFetch = globalThis.fetch;
const cdn = (input: string | URL | Request) => {
  const url = new URL(input instanceof Request ? input.url : String(input));
  if (url.hostname === "example.com" && AUDIO.test(url.pathname)) return new Response(OGG, { headers: { "content-type": "audio/ogg" } });
  const id = url.hostname === "cdn.discordapp.com" ? url.pathname.split("/").find((x) => x.startsWith("11800000000000")) : undefined;
  const image = id && (avatars.get(id) ?? avatars.get(GID));
  return image ? new Response(image, { headers: { "content-type": "image/png" } }) : undefined;
};
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) =>
  mojangFetch(input, init) ?? oauthFetch(input, init) ?? cdn(input) ?? realFetch(input, init)) as typeof fetch;

const CATALOG = [
  ["dQw4w9WgXcQ", "Never Gonna Give You Up", "Rick Astley", 212000],
  ["djV11Xbc914", "Take On Me", "a-ha", 225000],
  ["yKNxeF4KMsY", "Yellow", "Coldplay", 266000],
  ["d020hcWA_Wg", "Clocks", "Coldplay", 307000],
  ["dvgZkm1xWPE", "Viva la Vida", "Coldplay", 242000],
  ["k4V3Mo61fJM", "Fix You", "Coldplay", 295000],
  ["FTQbiNvZqaY", "Africa", "TOTO", 295000],
  ["fJ9rUzIMcZQ", "Bohemian Rhapsody", "Queen", 354000],
] as const;
const track = ([identifier, title, artist, length]: (typeof CATALOG)[number]) => ({
  encoded: `enc:${identifier}`,
  info: {
    identifier,
    isSeekable: true,
    author: artist,
    length,
    isStream: false,
    position: 0,
    title,
    uri: `https://www.youtube.com/watch?v=${identifier}`,
    artworkUrl: `https://i.ytimg.com/vi/${identifier}/maxresdefault.jpg`,
    isrc: null,
    sourceName: "youtube",
  },
  pluginInfo: {},
  userData: {},
});
const load = (identifier: string) => {
  if (identifier.includes("playlist"))
    return { loadType: "playlist", data: { info: { name: "Mix", selectedTrack: -1 }, pluginInfo: {}, tracks: CATALOG.map(track) } };
  const id = CATALOG.find((t) => identifier.includes(t[0]));
  if (id) return { loadType: "track", data: track(id) };
  const words = identifier
    .replace(/^\w+search:/, "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const found = CATALOG.filter((t) => words.some((w) => `${t[1]} ${t[2]}`.toLowerCase().includes(w)));
  return found.length ? { loadType: "search", data: found.map(track) } : { loadType: "empty", data: {} };
};
const lavalink = new Set<Bun.ServerWebSocket<unknown>>();
const playing = new Map<string, (typeof CATALOG)[number]>();
const lavalinkEvent = (guildId: string, type: string, t: (typeof CATALOG)[number], extra: Record<string, unknown> = {}) => {
  for (const ws of lavalink) ws.send(JSON.stringify({ op: "event", type, guildId, track: track(t), ...extra }));
};

const refuse = { gateway: false };
const SHARD: Record<string, () => void> = {
  shardDisconnect: () => gateway.sockets.at(-1)?.terminate(),
  shardReconnecting: () => gateway.sockets.at(-1)?.send(JSON.stringify({ op: 7, d: null })),
  shardError: () => {
    refuse.gateway = true;
    gateway.sockets.at(-1)?.terminate();
  },
};
const server = Bun.serve<string>({
  port: 0,
  async fetch(req, srv) {
    const url = new URL(req.url);
    if (url.pathname === "/gateway" && refuse.gateway) {
      refuse.gateway = false;
      return new Response("down", { status: 503 });
    }
    if (["/gateway", "/v4/websocket", "/voice/"].includes(url.pathname))
      return srv.upgrade(req, { data: url.pathname }) ? undefined : new Response("no", { status: 400 });
    if (url.pathname === "/api/gateway/bot")
      return Response.json({ url: `ws://localhost:${srv.port}/gateway`, shards: 1, session_start_limit: { max_concurrency: 16 } });
    if (url.pathname === "/v4/loadtracks") return Response.json(load(url.searchParams.get("identifier") ?? ""));
    if (url.pathname.startsWith("/v4/")) {
      const guildId = url.pathname.split("/").at(-1) as string;
      const body = req.method === "PATCH" ? ((await req.json()) as { track?: { encoded?: string | null } }) : {};
      const before = playing.get(guildId);
      const next = CATALOG.find((x) => `enc:${x[0]}` === body.track?.encoded);
      if (body.track && before) lavalinkEvent(guildId, "TrackEndEvent", before, { reason: next ? "replaced" : "stopped" });
      if (body.track) playing.delete(guildId);
      if (next) {
        playing.set(guildId, next);
        lavalinkEvent(guildId, "TrackStartEvent", next);
      }
      if (req.method === "DELETE") playing.delete(guildId);
      return req.method === "DELETE" ? new Response(null, { status: 204 }) : Response.json({});
    }
    if (!url.pathname.startsWith("/api/")) return new Response("not found", { status: 404 });
    const run = ctx.cur;
    if (run) run.inflight++;
    try {
      return await api(req, url.pathname.slice(4) + url.search);
    } finally {
      if (run) {
        run.inflight--;
        run.active = realNow();
      }
    }
  },
  websocket: {
    open(ws) {
      if (ws.data === "/v4/websocket") {
        lavalink.add(ws);
        ws.send(JSON.stringify({ op: "ready", resumed: false, sessionId: "s1" }));
        return;
      }
      if (ws.data === "/voice/") return;
      gateway.sockets.push(ws);
      ws.send(JSON.stringify({ op: 10, d: { heartbeat_interval: 1e9 } }));
    },
    close(ws) {
      lavalink.delete(ws);
    },
    message(ws, raw) {
      if (ws.data === "/v4/websocket") return;
      if (ws.data === "/voice/") return voiceMessage(ws, raw);
      const { op, d } = JSON.parse(String(raw)) as { op: number; d: any };
      if (op === 1) ws.send(JSON.stringify({ op: 11 }));
      if (op === 2) {
        send(ws, "READY", {
          v: 10,
          user: botUser,
          guilds: [{ id: GID, unavailable: true }],
          session_id: "session-1",
          resume_gateway_url: `ws://localhost:${server.port}/gateway`,
          application: { id: botUser.id, flags: 0 },
        });
        send(ws, "GUILD_CREATE", guildCreate());
      }
      if (op === 6) send(ws, "RESUMED", {});
      if (op === 8)
        send(ws, "GUILD_MEMBERS_CHUNK", { guild_id: GID, members: db.members, chunk_index: 0, chunk_count: 1, nonce: d?.nonce });
      if (op === 4) {
        send(ws, "VOICE_STATE_UPDATE", {
          ...voiceState(botUser.id, d?.channel_id ?? null),
          self_deaf: !!d?.self_deaf,
          self_mute: !!d?.self_mute,
        });
        if (d?.channel_id) send(ws, "VOICE_SERVER_UPDATE", { token: "vt", guild_id: GID, endpoint: `ws://localhost:${server.port}/voice` });
      }
    },
  },
});

const PORTS: Record<number, number> = {
  [mcFake.javaPort]: 25565,
  [mcFake.queryPort]: 25565,
  [mcFake.bedrockPort]: 19132,
  [mcFake.rconPort]: 25575,
};
const scrub = (replies: Reply[]): Reply[] =>
  JSON.parse(
    JSON.stringify(replies).replace(
      new RegExp(`(127\\.0\\.0\\.1:)?\\b(${Object.keys(PORTS).join("|")})\\b`, "g"),
      (_, ip, port) => `${ip ? "203.0.113.7:" : ""}${PORTS[port]}`,
    ),
  );

const flat = (replies: Reply[]) => {
  const texts = (c: any): string[] =>
    c?.type === 10 ? [c.content] : [...(c?.components ?? []), ...(c?.accessory ? [c.accessory] : [])].flatMap(texts);
  const fields = (list: any[] = []) =>
    list.reduce<string[]>((lines, f, i) => {
      const s = `${f.name}: ${f.value}`;
      if (f.inline && list[i - 1]?.inline) lines[lines.length - 1] += `   ${s}`;
      else lines.push(s);
      return lines;
    }, []);
  return replies
    .filter((r) => r.channel !== "DM" && !r.modal && !r.deferred)
    .flatMap((r) => [
      r.content,
      ...(r.embeds ?? []).flatMap((e) => [e.author?.name, e.title, e.description, ...fields(e.fields), e.footer?.text]),
      ...(r.components ?? []).flatMap(texts),
    ])
    .filter((x) => x !== undefined && x !== null && x !== "")
    .join("\n");
};

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
const walk = (list: any[] = []): any[] =>
  list.flatMap((c) => [c, ...walk(c.components), ...(c.accessory ? [c.accessory] : []), ...(c.component ? [c.component] : [])]);
const sentBy = (match: (c: any) => boolean) => {
  for (const m of [...db.messages.values()].reverse()) {
    if (m.author?.id !== botUser.id) continue;
    const c = walk(m.components).find(match);
    if (c) return { message: m, component: c };
  }
  return undefined;
};
type Who = { id?: string; who?: string; values?: Record<string, unknown> };
const interactionOf = (input: string, code: string, o: Who = {}) => {
  const who = o.who ?? author.id;
  const resolved: Record<string, Record<string, unknown>> = {};
  const add = (kind: string, id: string, value: unknown) => {
    resolved[kind] = { ...resolved[kind], [id]: value };
    return id;
  };
  const user = (id: string) => (
    add("users", id, userById(id)),
    member(id) && add("members", id, { ...member(id), user: undefined, permissions: "8" }),
    id
  );
  const valueOf = (raw: string): [number, unknown] => {
    const name = raw.replace(/^[@#]/, "").toLowerCase();
    const u = [...db.members.map((m) => m.user), ...W.users.map((x) => userById(x.id))].find(
      (x) => x?.username === name || x?.global_name?.toLowerCase() === name,
    );
    const r = db.roles.find((x) => x.name.toLowerCase() === name);
    const c = db.channels.find((x) => x.name.toLowerCase() === name);
    if (raw.startsWith("@") && r && !u) return [8, add("roles", r.id, r)];
    if (raw.startsWith("@")) return [6, user(u?.id ?? S(502))];
    if (raw.startsWith("#") && c) return [7, add("channels", c.id, c)];
    if (/^(true|false)$/i.test(raw)) return [5, raw.toLowerCase() === "true"];
    if (/^[\w-]+\.\w{2,4}$/.test(raw))
      return [
        11,
        add("attachments", S(640), {
          id: S(640),
          filename: raw,
          size: 20480,
          url: `https://cdn.discordapp.com/attachments/${HERE}/${S(640)}/${raw}`,
          proxy_url: "",
          content_type: "image/png",
        }),
      ];
    return /^-?\d{1,15}$/.test(raw) ? [4, Number(raw)] : [3, raw];
  };
  const base = {
    id: o.id ?? snowflake(9),
    application_id: W.bot.id,
    token: "interaction-token",
    guild_id: GID,
    channel_id: HERE,
    channel: db.channels.find((c) => c.id === HERE),
    member: { ...member(who), permissions: who === author.id ? "1099780074502" : "0" },
    locale: "en-US",
    guild_locale: "en-US",
    app_permissions: "8",
    context: 0,
    authorizing_integration_owners: { "0": GID },
    entitlements: /without/.test(input) ? [] : db.entitlements.filter((e) => e.user_id === who && !e.deleted && !e.consumed),
    version: 1,
  };
  if (input.startsWith("/")) {
    const [head = "", ...pairs] = input.slice(1).split(/\s+(?=[\w-]+:)/);
    const [name = "", ...subs] = head.split(/\s+/);
    let options: Record<string, unknown>[] = pairs.map((pair) => {
      const [key = "", ...rest] = pair.split(":");
      const [type, value] = valueOf(rest.join(":").trim());
      return { name: key, type, value };
    });
    const auto = /\$autocomplete|\$isAutocomplete|\$focusedOption/.test(code);
    if (auto && options.length) (options[options.length - 1] as Record<string, unknown>).focused = true;
    if (subs.length === 2) options = [{ name: subs[0], type: 2, options: [{ name: subs[1], type: 1, options }] }];
    if (subs.length === 1) options = [{ name: subs[0], type: 1, options }];
    const known = COMMANDS.find((c) => c.name === name);
    return {
      ...base,
      type: auto ? 4 : 2,
      data: { id: known?.id ?? S(903), name, type: known?.type ?? 1, guild_id: GID, options, resolved },
    };
  }
  const synthetic = {
    ...storedMessage(),
    id: S(630),
    content: "",
    embeds: [],
    reactions: [],
    attachments: [],
    poll: undefined,
    sticker_items: [],
  };
  const component = (component_type: number, custom_id: string, values?: string[], found?: { message: any; component: any }) => ({
    ...base,
    type: 3,
    message: found?.message ?? synthetic,
    data: { component_type, custom_id: found?.component.custom_id ?? custom_id, ...(values ? { values, resolved } : {}) },
  });
  let m: RegExpMatchArray | null;
  if ((m = input.match(/clicks (?:the )?(.+?)(?: button)?\)/))) {
    const label = m[1] as string;
    const found = sentBy(
      (c) =>
        c.type === 2 &&
        ((slug(c.label ?? "") === slug(label) && (slug(label) !== "" || c.label === label)) ||
          c.custom_id === label ||
          c.emoji?.name === label),
    );
    return component(2, slug(label), undefined, found);
  }
  if ((m = input.match(/picks (.+?)(?: in (?:a|the) (\w+)? ?menu)?\)/))) {
    const [, what = "", kind = ""] = m;
    const type = { channel: 8, role: 6, mentionable: 7, user: 5 }[kind] ?? 3;
    const found = sentBy((c) => c.type === type);
    const picked = o.values?.values as string[] | undefined;
    if (type === 8) return component(8, "channel_menu", picked ?? [valueOf(what)[1] as string], found);
    if (type === 6)
      return component(
        6,
        "role_menu",
        (picked ?? [S(202), S(203)]).map((id) =>
          add(
            "roles",
            id,
            db.roles.find((r) => r.id === id),
          ),
        ),
        found,
      );
    if (type === 7) return component(7, "mentionable_menu", (picked ?? [S(502)]).map(user), found);
    if (type === 5) return component(5, "user_menu", picked ?? [valueOf(what.startsWith("@") ? what : "@bob")[1] as string], found);
    const labels = what
      .replace(/^an? /, "")
      .split(/,\s*|\s+and\s+/)
      .map(slug);
    const options = (found?.component.options ?? []) as { label: string; value: string }[];
    return component(3, "menu", picked ?? labels.map((l) => options.find((x) => slug(x.label) === l || x.value === l)?.value ?? l), found);
  }
  if (/submits/.test(input)) {
    const modal = ctx.cur?.replies.findLast((r) => r.modal)?.modal;
    const value = (id: string) => (o.values?.[id] as string | undefined) ?? `Example ${id}`;
    const fields = modal
      ? walk(modal.components)
          .filter((c) => c.custom_id && c.type !== 1)
          .map((c) =>
            c.type === 4
              ? { type: 1, components: [{ type: 4, custom_id: c.custom_id, value: value(c.custom_id) }] }
              : {
                  type: 18,
                  component: {
                    type: c.type,
                    custom_id: c.custom_id,
                    values: [o.values?.[c.custom_id] ?? c.options?.[0]?.value].flat().filter((x) => x !== undefined),
                  },
                },
          )
      : ([...new Set([...code.matchAll(/\$input\[([\w-]+)/g)].map((x) => x[1] as string))] as string[]).map((id) => ({
          type: 1,
          components: [{ type: 4, custom_id: id, value: value(id) }],
        }));
    const components = fields.length ? fields : [{ type: 1, components: [{ type: 4, custom_id: "answer", value: value("answer") }] }];
    return { ...base, type: 5, message: synthetic, data: { custom_id: modal?.custom_id ?? "form", components } };
  }
  if ((m = input.match(/Apps > (.+?) on (.+)\)/))) {
    const onMessage = /message/.test(m[2] as string);
    const target = onMessage ? (add("messages", W.message.id, storedMessage()), W.message.id) : user(S(502));
    return { ...base, type: 2, data: { id: S(904), name: m[1], type: onMessage ? 3 : 2, guild_id: GID, target_id: target, resolved } };
  }
  return undefined;
};
const INTERACTION = /^\/|^\((?!then|you |another)[^)]*(click|picks|submits|Apps >)/i;
const AUTO = new Set(["clientReady", "shardReady", "debug"]);
const EXTENSION_EVENTS: Record<string, string[]> = {
  "defeat-music": ["trackStart", "trackEnd", "trackError", "queueEnd", "playerDisconnect"],
  "defeat-minecraft": ["serverOnline", "serverOffline", "playerCountChange"],
  "defeat-linked": ["userLinked", "userUnlinked"],
  "defeat-db": ["variableCreate", "variableUpdate", "variableDelete"],
};
const eventOf = (pkg: string, key: string, ex: Example) => {
  if (ex.type) return ex.type;
  if (pkg.endsWith("-events")) return key;
  const names = [
    ...Object.keys(EVENTS),
    ...AUTO,
    "guildCreate",
    "messageCreate",
    "interactionCreate",
    "error",
    ...Object.values(EXTENSION_EVENTS).flat(),
  ];
  const hint = `${ex.input.match(/^\((\w+) command/)?.[1] ?? ""} ${ex.code.match(/^\$c\[([^\]]*)\]/)?.[1] ?? ""}`;
  return names.find((n) => new RegExp(`\\b${n}\\b`).test(hint));
};

type Step = {
  input?: string;
  code?: string;
  type?: string;
  event?: string;
  data?: Record<string, unknown>;
  user?: string;
  values?: Record<string, unknown>;
  minecraft?: { players?: string[]; online?: boolean };
  link?: boolean | string;
  unlink?: boolean | string;
  push?: { user?: string; platform_name?: string; platform_username?: string; metadata?: Record<string, unknown> };
};
type Example = {
  input: string;
  code: string;
  type?: string;
  data?: Record<string, unknown>;
  setup?: Step[];
  after?: Step[];
  options?: { client?: Record<string, unknown> } & Record<string, Record<string, unknown> | undefined>;
  fail?: Fail[];
  output?: string;
  reply?: Reply[];
};

const load2 = (path: string) => require(path) as Record<string, any>;
const until = async (check: () => boolean, ms: number) => {
  const end = realNow() + ms;
  while (!check() && realNow() < end) await new Promise((r) => realTimeout(r, 2));
  return check();
};
const comment = (code: string) => {
  if (!code.startsWith("$c[")) return "";
  let depth = 0;
  for (let i = 2; i < code.length; i++) {
    if (code[i] === "[") depth++;
    if (code[i] === "]" && !--depth) return code.slice(3, i);
  }
  return "";
};
const word = (text: string) => text.slice(1).split(/\s+/)[0]?.toLowerCase();
const clean = (input: string) =>
  input
    .replace(/^\([^)]*\)\s*(?=!)/, "")
    .replace(/\s*\((then|you|another)\b[^)]*\)\s*$/, "")
    .replace(/\s*\((\d+) (files?|images?) attached\)$/, "");
const fileCount = (input: string) => Number(input.match(/\((\d+) (files?|images?) attached\)$/)?.[1] ?? 0);

const runOne = async (pkg: string, key: string, index: number, ex: Example) => {
  const base = pkg.replace(/-events$/, "");
  const { repo, ext } = PACKAGES[base] as (typeof PACKAGES)[string];
  const runs = comment(ex.code).match(/^An? (\w+) command\. (![\w-]+) runs (.+)$/s);
  const event = pkg.endsWith("-events") || ex.input.startsWith("(") || ex.type || runs ? eventOf(pkg, key, ex) : undefined;
  const input = clean(ex.input);
  const files = fileCount(ex.input);
  const result = {
    package: pkg,
    key,
    index,
    input: ex.input,
    code: ex.code,
    status: "",
    reason: undefined as string | undefined,
    expected: ex.output ?? flat(ex.reply ?? []),
    actual: [] as Reply[],
    flat: "",
    error: undefined as string | undefined,
    unknown: [] as string[],
  };
  const skip = (reason: string) => Object.assign(result, { status: "skipped", reason });
  const interaction =
    INTERACTION.test(ex.input) || event === "interactionCreate"
      ? interactionOf(event === "interactionCreate" ? "(clicks the Agree button)" : ex.input, ex.code)
      : undefined;
  const extensionEvent = !!event && Object.values(EXTENSION_EVENTS).flat().includes(event);
  const raw = !!event && /^[A-Z_]+$/.test(event);
  if (!input.startsWith("!") && !event && !interaction) return skip("no event or command to run");
  if (process.platform === "win32" && ex.code.includes("$symlink["))
    return skip("creating symlinks needs Linux, or Developer Mode on Windows");
  if (event === "error" && !input.startsWith("!") && !ex.after?.length) return skip("error needs a failing command in input or after");
  if (/\((then|you|another)\b/.test(ex.input) && !ex.after) return skip("follow-up interactions not simulated: add after steps");
  const DS = load2(
    join(defeat, repo === "DefeatScript" ? "DefeatScript/dist/index.js" : `${repo}/node_modules/@bydefeat/defeatscript/dist/index.js`),
  );
  resetEnv();
  resetWorld();
  resetOauth();
  mcFake.setPlayers(["Alice", "Bob", "Carol"]);
  await mcFake.setOnline(true);
  playing.clear();
  const mcEvents = base === "defeat-minecraft" && (pkg !== base || [...(ex.setup ?? []), ...(ex.after ?? [])].some((s) => s.minecraft));
  const extension = ext?.(load2(join(defeat, repo, "src/index.ts")), server.port!, {
    ...(mcEvents ? { statusTTL: 0 } : {}),
    ...ex.options?.[base],
  });
  process.chdir(tmpdir());
  rmSync(SANDBOX, { recursive: true, force: true });
  mkdirSync(SANDBOX, { recursive: true });
  process.chdir(SANDBOX);
  for (const [name, text] of Object.entries(W.files)) {
    const file = join(SANDBOX, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    utimesSync(file, (W.now - 3600000) / 1000, (W.now - 86400000) / 1000);
  }
  const run: Run = {
    pkg,
    slug: key.replace(/^\$/, "").toLowerCase(),
    index,
    replies: [],
    ids: new Map(),
    dms: new Set(),
    unknown: [],
    files: 0,
    inflight: 0,
    active: realNow(),
    cmd: snowflake(),
    setup: false,
    fail: ex.fail ?? [],
    acked: new Set(),
  };
  ctx.cur = run;
  const errors: unknown[] = [];
  const command = interaction
    ? { type: "interactionCreate", code: ex.code }
    : event && event !== "messageCreate"
      ? { type: event, code: ex.code }
      : input.startsWith("!")
        ? { name: word(input), code: ex.code }
        : { code: ex.code };
  const steps = [...(ex.setup ?? []), ...(ex.after ?? [])];
  const commands = [
    command,
    ...steps
      .filter((s) => s.type)
      .map((s) => ({ type: s.type, code: s.code ?? ex.code, ...(s.input?.startsWith("!") ? { name: word(s.input) } : {}) })),
    ...(runs ? [{ name: word(runs[2] as string), code: `${runs[3]}$stop` }] : []),
    ...steps.filter((s) => !s.type && s.input?.startsWith("!")).map((s) => ({ name: word(s.input as string), code: s.code ?? ex.code })),
  ].filter((c, i, all) => !("name" in c) || all.findIndex((d) => "name" in d && d.name === c.name && d.type === c.type) === i);
  let client: any;
  const logs: string[] = [];
  const consoleLog = console.log;
  console.log = (...a: unknown[]) => (logs.push(a.join(" ")), consoleLog(...a));
  let pending = 0;
  let started = false;
  let stepNo = 0;
  try {
    client = new DS.DefeatClient({
      token: `${btoa(botUser.id)}.Z2RvY3M.${"x".repeat(38)}`,
      prefixes: ["!"],
      commands,
      api: `http://localhost:${server.port}/api`,
      extensions: extension ? [extension] : [],
      allowUnsafe: true,
      reconnectDelay: 10,
      loginTimeout: 1e9,
      onError: (e: unknown) => String(e).includes("keeps tokens in memory") || errors.push(e),
      ...ex.options?.client,
    });
    const execute = client.execute.bind(client);
    client.execute = async (...a: unknown[]) => {
      pending++;
      started = true;
      run.active = realNow();
      try {
        return await execute(...a);
      } finally {
        pending--;
        run.active = realNow();
      }
    };
    if (base === "defeat-minecraft") {
      const emitRaw = client.emit.bind(client);
      client.emit = (type: string, d: { event?: { server?: string } }) =>
        EXTENSION_EVENTS["defeat-minecraft"]?.includes(type) && d?.event?.server !== "survival" ? undefined : emitRaw(type, d);
    }
    await client.login();
    await until(() => client.cache.raw.guilds.has(GID), 1000);
    if (extension && base === "defeat-music") await until(() => (extension as any).lavalink.connected, 1000);
    const r = client.scriptTimers;
    const done = () =>
      pending === 0 &&
      run.inflight === 0 &&
      r.all.size === 0 &&
      r.pending === 0 &&
      r.collectors.size === 0 &&
      r.sockets.size === 0 &&
      r.connecting === 0;
    const settle = async (wait: number, jump = true) => {
      await until(() => started, wait);
      const end = realNow() + 3000;
      let jumps = 0;
      while (realNow() < end) {
        await new Promise((ok) => realTimeout(ok, 2));
        if (run.inflight > 0 || realNow() - run.active < 20) continue;
        if (done()) break;
        if (!jump) {
          if (realNow() - run.active >= 60) break;
          continue;
        }
        if ((r.all.size || r.pending || r.collectors.size) && jumps < 50 && advance()) {
          jumps++;
          run.active = realNow();
        }
      }
    };
    const say = (text: string, id: string, n = 0, who = author.id) => emit("MESSAGE_CREATE", messageCreate(text, id, n, who));
    let polled = false;
    const poll = async () => {
      await extension.minecraft.poll();
      polled = true;
    };
    const minecraft = async (change: NonNullable<Step["minecraft"]>) => {
      if (!polled) await poll();
      if (change.players) mcFake.setPlayers(change.players);
      if (change.online !== undefined) await mcFake.setOnline(change.online);
      await poll();
    };
    const linked = () => extension.linked;
    const link = (id: string) => linkUser(linked().url, (userById(id) ?? userByName(id)) as any, extension.handle);
    const MUSIC: Record<string, (guild: string, t: (typeof CATALOG)[number]) => void> = {
      trackStart: (g, t) => lavalinkEvent(g, "TrackEndEvent", t, { reason: "finished" }),
      trackEnd: (g, t) => lavalinkEvent(g, "TrackEndEvent", t, { reason: "finished" }),
      queueEnd: (g, t) => lavalinkEvent(g, "TrackEndEvent", t, { reason: "finished" }),
      trackError: (g, t) =>
        lavalinkEvent(g, "TrackExceptionEvent", t, {
          exception: { message: "This video is unavailable", severity: "common", cause: "Video unavailable" },
        }),
    };
    const DEFAULTS: Record<string, () => Promise<void> | void> = {
      serverOnline: () => minecraft({ online: false }).then(() => minecraft({ players: ["Alice"], online: true })),
      serverOffline: () => minecraft({ online: false }),
      playerCountChange: () => minecraft({ players: ["Alice", "Bob", "Carol", "Notch", "jeb_"] }),
      userLinked: () => link(author.id).then(() => undefined),
      userUnlinked: async () => {
        if (
          !(await linked()
            .access(author.id)
            .catch(() => undefined))
        )
          await link(author.id);
        deauthorize(author.id);
        await linked()
          .call(author.id, "$setLinkedValue", "GET", "/users/@me")
          .catch(() => undefined);
      },
      playerDisconnect: () => emit("VOICE_STATE_UPDATE", voiceState(botUser.id, null)),
    };
    const fire = async (name: string, data?: Record<string, unknown>) => {
      if (/^[A-Z_]+$/.test(name)) return emit(name, data ?? {});
      const list = EVENTS[name]?.();
      if (list) {
        for (const [i, [t, d]] of list.entries()) emit(t, i === list.length - 1 && data ? { ...(d as object), ...data } : d);
        return;
      }
      if (MUSIC[name] && !data) {
        for (const [g, t] of playing) MUSIC[name]?.(g, t);
        return;
      }
      if (DEFAULTS[name] && !data) return DEFAULTS[name]?.();
      if (SHARD[name]) return SHARD[name]?.();
      client.emit(name, { event: data ?? {} });
    };
    const doStep = async (step: Step) => {
      if (step.type) return;
      started = false;
      const who = step.user ? (userByName(step.user)?.id ?? step.user) : author.id;
      const id = snowflake(1000 + ++stepNo);
      if (step.minecraft) await minecraft(step.minecraft);
      else if (step.link !== undefined) await link(typeof step.link === "string" ? step.link : author.id);
      else if (step.unlink !== undefined) deauthorize(typeof step.unlink === "string" ? step.unlink : author.id);
      else if (step.push) {
        const { user = author.id, metadata = {}, ...rest } = step.push;
        await linked().push(user, "$push", { ...rest, metadata: linked().metadata(metadata, "$push") });
      } else if (step.event) await fire(step.event, step.data);
      else if (step.input && INTERACTION.test(step.input))
        dispatch("INTERACTION_CREATE", interactionOf(step.input, step.code ?? ex.code, { id, who, values: step.values }));
      else if (step.input) say(clean(step.input), id, fileCount(step.input), who);
    };
    if (ex.setup) {
      run.setup = true;
      for (const step of ex.setup) {
        await doStep(step);
        await settle(step.type ? 0 : 300);
      }
      run.setup = false;
      run.replies.length = 0;
      started = false;
    }
    const after = ex.after?.length ? ex.after : undefined;
    if (interaction)
      dispatch("INTERACTION_CREATE", interactionOf(event === "interactionCreate" ? "(clicks the Agree button)" : ex.input, ex.code));
    else if (raw || (event && (EVENTS[event] || SHARD[event])) || (extensionEvent && !input.startsWith("!")))
      await fire(event as string, event === "autoModerationActionExecution" ? { ...automodVariant(ex.input), ...ex.data } : ex.data);
    else if (input.startsWith("!") || !event || event === "messageCreate") say(input, run.cmd, files);
    await settle(AUTO.has(event ?? "") ? 50 : 300, !after);
    for (const step of after ?? []) {
      await doStep(step);
      await settle(300, false);
    }
    if (after) await settle(0);
  } catch (e) {
    errors.push(e);
  } finally {
    client?.destroy();
    ctx.cur = undefined;
    console.log = consoleLog;
  }
  const message = (e: unknown) => (e instanceof Error ? e.message : String(e));
  if (base === "defeat-minecraft") run.replies = scrub(run.replies);
  result.actual = run.replies;
  result.flat = flat(run.replies);
  result.unknown = run.unknown;
  if (errors.length) result.error = errors.map(message).join("\n");
  const logged = ex.output?.match(/^\(logs "(.*)"\)$/)?.[1];
  if (logged) result.flat = logs.join("\n");
  result.status = (
    logged ? logs.includes(logged) && !run.replies.length : Bun.deepEquals(JSON.parse(JSON.stringify(run.replies)), ex.reply)
  )
    ? "ok"
    : errors.length && !run.replies.length
      ? "error"
      : "mismatch";
  return result;
};

writeFileSync(
  join(root, "reference/world.json"),
  `${JSON.stringify(
    {
      guild: W.guild,
      bot: { id: W.bot.id, name: W.bot.displayName },
      author: { id: W.author.id, name: W.author.name, displayName: W.author.displayName },
      users: W.users.map((u) => ({
        id: u.id,
        name: u.name,
        displayName: u.displayName,
        ...(u.guest ? { member: false } : {}),
        ...(u.banned ? { banned: u.banned } : {}),
      })),
      roles: W.roles.map((r) => ({ id: r.id, name: r.name, color: r.color })),
      channels: W.channels.map((c) => ({ id: c.id, name: c.name, type: c.type, ...(c.parent ? { parent: c.parent } : {}) })),
      threads: W.threads.map((t) => ({ id: t.id, name: t.name, parent: t.parent })),
      tags: W.tags.map((t) => ({ id: t.id, name: t.name })),
      emojis: W.emojis,
      invite: W.invite,
      vanity: W.vanity,
      template: W.template,
    },
    null,
    2,
  )}\n`,
);

const guides = flag("--guides") ?? join(root, "reference/guides");
const results: Awaited<ReturnType<typeof runOne>>[] = [];
for (const pkg of readdirSync(guides))
  for (const file of readdirSync(join(guides, pkg))) {
    const path = join(guides, pkg, file);
    const data = JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown[]>;
    let changed = false;
    for (const [key, items] of Object.entries(data))
      for (const [index, item] of items.entries()) {
        if (typeof item !== "object" || !`${pkg}/${file} ${key}#${index}`.includes(filter)) continue;
        const r = await runOne(pkg, key, index, item as Example);
        results.push({ ...r, file } as typeof r);
        if (WRITE && !r.error && r.status !== "skipped") {
          const { output, reply, ...rest } = item as Example;
          items[index] = { ...rest, reply: r.actual };
          changed = true;
        }
        if (filter)
          console.log(
            `${r.status.padEnd(8)} ${pkg} ${key}#${index}${r.status === "ok" ? "" : `\n  want: ${JSON.stringify(r.expected)}\n  got:  ${JSON.stringify(r.flat)}${r.error ? `\n  err:  ${r.error}` : ""}${r.reason ? `\n  why:  ${r.reason}` : ""}`}`,
          );
      }
    if (changed) writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
  }
writeFileSync(REPORT, JSON.stringify(results, null, 2));
const table: Record<string, Record<string, number>> = {};
for (const r of results) {
  table[r.package] ??= { ok: 0, mismatch: 0, error: 0, skipped: 0 };
  (table[r.package] as Record<string, number>)[r.status]++;
}
console.table(table);
await server.stop(true);
await mcFake.stop();
process.chdir(tmpdir());
rmSync(SANDBOX, { recursive: true, force: true });
process.exit(0);
