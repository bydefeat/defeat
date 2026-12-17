import { deepStrictEqual as same, ok } from "node:assert/strict";
import { deauthorize, linkUser, oauthFetch } from "./discord-oauth";
import { minecraftOptions, startMinecraft, useFakeDns } from "./minecraft";
import { mojangFetch } from "./mojang";

const DEFEAT = process.env.DEFEAT ?? "B:/Development/Defeat";
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) =>
  mojangFetch(input, init) ?? oauthFetch(input, init) ?? realFetch(input, init)) as typeof fetch;

const step = async (name: string, fn: () => Promise<unknown>) => {
  const t = performance.now();
  await fn();
  console.log(`ok ${name} (${Math.round(performance.now() - t)} ms)`);
};

const fake = await startMinecraft();
useFakeDns(fake);
const MC = require(`${DEFEAT}/DefeatMinecraft/src/index.ts`);
const ext = MC.defeatMinecraft({ ...minecraftOptions(fake), statusTTL: 0, timeout: 1500 });
const mc = ext.minecraft;
const ctx = { env: { net: { allowPrivate: false } } };
const look = (kind: string, host?: string) => mc.lookup(ctx, "$check", kind, host);

await step("java status via SRV", async () => {
  const s = await look("java", "survival");
  same([s.online, s.host, s.port, s.version.name, s.version.protocol], [true, "play.example.com", 25565, "Paper 1.21.4", 769]);
  same([s.players.online, s.players.max, s.players.sample.map((p: { name: string }) => p.name)], [3, 20, ["Alice", "Bob", "Carol"]]);
  same(s.motd, { text: "Survival 1.21", raw: "§6Survival §a§l1.21" });
  ok(s.favicon.startsWith("data:image/png;base64,") && s.latency >= 40, JSON.stringify(s).slice(0, 300));
  same((await look("java", "play.example.com")).players.online, 3);
});

await step("bedrock status", async () => {
  const s = await look("bedrock", "pe.example.com");
  same(
    [s.online, s.host, s.edition, s.motd.text, s.version.name, s.players, s.map, s.gamemode],
    [true, "pe.example.com", "MCPE", "Bedrock Survival", "1.21.50", { online: 7, max: 30 }, "Survival world", "Survival"],
  );
  console.log(`   bedrock port ${s.port}`);
});

await step("query full stat", async () => {
  const s = await look("query", "play.example.com");
  same(
    [s.software, s.plugins, s.players.list, s.map, s.version],
    ["Paper on 1.21.4-232", ["LuckPerms 5.4.145", "EssentialsX 2.20.1", "WorldEdit 7.3.9"], ["Alice", "Bob", "Carol"], "world", "1.21.4"],
  );
});

await step("rcon", async () => {
  same(await mc.command("$mcRcon", "", "list"), "There are 3 of a max of 20 players online: Alice, Bob, Carol");
  same(await mc.command("$mcRcon", "survival", "whitelist add Notch"), "Added Notch to the whitelist");
  same(await mc.command("$mcRcon", "survival", "time set day"), "Set the time to 1000");
  same(await mc.command("$mcRcon", "survival", "say hi"), "");
  const many = Array.from({ length: 400 }, (_, i) => `Player${i}`);
  fake.setPlayers(many);
  same(await mc.command("$mcRcon", "", "list"), `There are 400 of a max of 20 players online: ${many.join(", ")}`);
  fake.setPlayers(["Alice", "Bob", "Carol"]);
  const bad = MC.defeatMinecraft({ servers: { s: { host: "127.0.0.1", rcon: { port: fake.rconPort, password: "nope" } } } });
  await bad.minecraft.command("$mcRcon", "s", "list").then(
    () => ok(false, "wrong password was accepted"),
    (e: Error) => same(e.message, "$mcRcon: s: the RCON password was refused"),
  );
});

await step("watch events", async () => {
  const events: [string, Record<string, unknown>][] = [];
  mc.client = {
    emit: (name: string, d: { event: Record<string, unknown> }) => d.event.server === "survival" && events.push([name, d.event]),
    report: (e: unknown) => console.error(e),
  };
  await mc.poll();
  fake.setPlayers(["Alice", "Bob", "Carol", "Notch", "jeb_"]);
  await mc.poll();
  await fake.setOnline(false);
  await mc.poll();
  await fake.setOnline(true);
  await mc.poll();
  same(
    events.map(([n]) => n),
    ["playerCountChange", "serverOffline", "serverOnline"],
  );
  same(events[0]?.[1].previous, 3);
  ok(String(events[1]?.[1].error).includes("ECONNREFUSED"), String(events[1]?.[1].error));
  mc.client = undefined;
});

await step("mojang profiles and images", async () => {
  same(await mc.uuid("notch", "$mcUUID"), "069a79f4-44e9-4726-a5be-fca90e38aaf5");
  const p = await mc.player("Notch", "$mcProfile");
  same(
    [p.name, p.skin, p.cape, p.model, p.head],
    [
      "Notch",
      "https://textures.minecraft.net/texture/292009a4925b58f02c77dadc3ecef07ea4c7472f64e0fdc32ce5522489362680",
      null,
      "classic",
      "https://mc-heads.net/avatar/069a79f444e94726a5befca90e38aaf5/64",
    ],
  );
  same((await mc.player("Alice", "$x")).model, "slim");
  ok((await mc.player("jeb_", "$x")).cape);
  same(await mc.uuid("Nobody_here", "$x"), null);
  same(await mc.profile("00000000000000000000000000000000", "$x"), null);
  for (const url of [p.head, p.body, p.skin]) {
    const b = new Uint8Array(await (await fetch(url)).arrayBuffer());
    same([b[1], b[2], b[3]], [0x50, 0x4e, 0x47]);
  }
});
await fake.stop();

const DS = require(`${DEFEAT}/DefeatLinked/node_modules/@bydefeat/defeatscript/dist/index.js`);
const LK = require(`${DEFEAT}/DefeatLinked/src/index.ts`);
const APP = "1180000000000000001";
const linkedEvents: [string, Record<string, unknown>][] = [];
const lext = LK.defeatLinked({
  clientId: APP,
  clientSecret: "secret",
  url: "https://bot.example.com/discord",
  port: 0,
  metadata: [
    { type: 2, key: "level", name: "Level", description: "Level at least" },
    { type: 7, key: "vip", name: "VIP", description: "Has VIP" },
  ],
});
const linked = lext.linked;
const store = DS.memoryStore();
await linked.attach({
  options: { store },
  baseStore: store,
  rest: {
    request: async (method: string, path: string, body?: unknown) =>
      oauthFetch(`https://discord.com/api/v10${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) })?.json(),
  },
  emit: (name: string, d: { event: Record<string, unknown> }) => linkedEvents.push([name, d.event]),
  report: (e: unknown) => console.error(e),
});
const listener = `http://127.0.0.1:${linked.server.address().port}/linked-role`;
const alice = { id: "1180000000000000501", username: "alice", global_name: "Alice" };

await step("linked metadata registered", async () => {
  same(oauthFetch(`https://discord.com/api/v10/applications/${APP}/role-connections/metadata`)?.status, 200);
  same(
    linked.schema.map((r: { key: string }) => r.key),
    ["level", "vip"],
  );
});

await step("link over the HTTP listener", async () => {
  const r = await linkUser(listener, alice);
  same([r.status, r.text], [200, "Your account is linked. You can close this tab."]);
  same(linkedEvents[0]?.[0], "userLinked");
  same(
    [(linkedEvents[0]?.[1].user as { username: string } | undefined)?.username, linkedEvents[0]?.[1].scopes],
    ["alice", ["identify", "role_connections.write"]],
  );
});

await step("link through handle()", async () => {
  await linkUser(linked.url, "1180000000000000502", lext.handle);
  same(
    (await linked.store.list("linked:user:")).map(([k]: [string]) => k.slice(12)),
    [alice.id, "1180000000000000502"],
  );
});

await step("role connection, refresh, revoke", async () => {
  await linked.push(alice.id, "$x", { platform_name: "My Game", metadata: linked.metadata({ level: 12, vip: true }, "$x") });
  same(await linked.call(alice.id, "$x", "GET", `/users/@me/applications/${APP}/role-connection`), {
    platform_name: "My Game",
    platform_username: null,
    metadata: { level: "12", vip: "1" },
  });
  const before = await linked.access(alice.id);
  const now = Date.now;
  Date.now = () => now() + 8 * 86400000;
  const after = await linked.access(alice.id);
  Date.now = now;
  ok(before && after && before !== after, "refresh did not issue a new token");
  deauthorize("1180000000000000502");
  await linked.call("1180000000000000502", "$x", "GET", "/users/@me").then(
    () => ok(false, "revoked token still works"),
    (e: Error) => ok(e.message.includes("removed the app's access"), e.message),
  );
  same(linkedEvents.at(-1)?.[0], "userUnlinked");
  same(await linked.unlink(alice.id), true);
  same(await linked.access(alice.id), undefined);
});
linked.close();
console.log("all fakes ok");
process.exit(0);
