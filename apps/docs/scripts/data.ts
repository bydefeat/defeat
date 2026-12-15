// Regenerates reference/data/*.json from the package sources (the same shape `defeat docs` prints).
// Usage: bun scripts/data.ts B:/Development/Defeat
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const defeat = process.argv[2];
if (!defeat) throw new Error("usage: bun scripts/data.ts <path to Defeat folder>");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const shape = (f: any) => ({
  name: f.name,
  tier: f.tier ?? "safe",
  args: (f.args ?? []).map((a: any) => ({ kind: a.kind, optional: !!a.isOptional, rest: !!a.isRest, values: a.values })),
});

const { docs } = await import(join(defeat, "DefeatScript/src/cli/docs.ts"));
const { defeatDB } = await import(join(defeat, "DefeatDB/src/index.ts"));
const { defeatCanvas } = await import(join(defeat, "DefeatCanvas/src/index.ts"));
const { functions, events, enums } = docs();

const lists = {
  defeatscript: { functions: functions.map(({ description, ...f }: any) => f), events, enums },
  "defeat-db": { functions: defeatDB({ path: ":memory:" }).functions.map(shape) },
  "defeat-canvas": { functions: defeatCanvas().functions.map(shape) },
};

for (const [pkg, data] of Object.entries(lists)) {
  const path = join(root, "reference/data", `${pkg}.json`);
  const old = JSON.parse(readFileSync(path, "utf8"));
  writeFileSync(path, `${JSON.stringify({ package: old.package, version: old.version, ...JSON.parse(JSON.stringify(data)) }, null, 2)}\n`);
  console.log(`${pkg}: ${data.functions.length} functions`);
}
