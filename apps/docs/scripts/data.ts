import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const defeat = process.argv[2];
if (!defeat) throw new Error("usage: bun scripts/data.ts <path to Defeat folder>");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const shape = (f: any) => {
  const args = f.args ?? [];
  return {
    name: f.name,
    tier: f.tier ?? "safe",
    brackets:
      !args.length && !f.ignoreArgs ? "none" : f.brackets === false || args.every((a: any) => a.isOptional) ? "optional" : "required",
    args: args.map((a: any) => ({ kind: a.kind, optional: !!a.isOptional, rest: !!a.isRest, values: a.values })),
  };
};

const { docs } = await import(join(defeat, "DefeatScript/src/cli/docs.ts"));
const { defeatDB } = await import(join(defeat, "DefeatDB/src/index.ts"));
const { defeatCanvas } = await import(join(defeat, "DefeatCanvas/src/index.ts"));
const music = (await import(join(defeat, "DefeatMusic/src/index.ts"))).definitions();
const linked = (await import(join(defeat, "DefeatLinked/src/index.ts"))).definitions();
const minecraft = (await import(join(defeat, "DefeatMinecraft/src/index.ts"))).definitions();
const giveaways = (await import(join(defeat, "DefeatGiveaways/src/index.ts"))).definitions();
const topgg = (await import(join(defeat, "DefeatTopgg/src/index.ts"))).definitions();
const { functions, events, enums } = docs();

const lists = {
  defeatscript: { functions: functions.map(({ description, ...f }: any) => f), events, enums },
  "defeat-db": { functions: defeatDB({ path: ":memory:" }).functions.map(shape) },
  "defeat-canvas": { functions: defeatCanvas().functions.map(shape) },
  "defeat-music": { functions: music.functions.map(shape), events: music.events.map((name: string) => ({ name, intents: 0 })) },
  "defeat-linked": { functions: linked.functions.map(shape), events: linked.events.map((name: string) => ({ name, intents: 0 })) },
  "defeat-minecraft": {
    functions: minecraft.functions.map(shape),
    events: minecraft.events.map((name: string) => ({ name, intents: 0 })),
  },
  "defeat-giveaways": {
    functions: giveaways.functions.map(shape),
    events: giveaways.events.map((name: string) => ({ name, intents: 0 })),
  },
  "defeat-topgg": { functions: topgg.functions.map(shape), events: topgg.events.map((name: string) => ({ name, intents: 0 })) },
};

for (const [pkg, data] of Object.entries(lists)) {
  const path = join(root, "reference/data", `${pkg}.json`);
  const old = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : { package: `@bydefeat/${pkg.replace("-", ".")}`, version: "1.0.0" };
  writeFileSync(path, `${JSON.stringify({ package: old.package, version: old.version, ...JSON.parse(JSON.stringify(data)) }, null, 2)}\n`);
  console.log(`${pkg}: ${data.functions.length} functions`);
}
