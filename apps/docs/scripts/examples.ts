import { createSim, type Example, type Result, worldJson } from "@bydefeat/defeat.sim";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const REPORT = flag("--report") ?? join(tmpdir(), "examples-report.json");
const WRITE = args.includes("--write");
const [defeat, filter = ""] = args.filter((a, i) => !a.startsWith("--") && !["--report", "--guides"].includes(args[i - 1] as string));
if (!defeat)
  throw new Error("usage: node scripts/examples.ts <path to Defeat folder> [filter] [--write] [--report <path>] [--guides <dir>]");

const REPOS = {
  defeatscript: "DefeatScript",
  "defeat-db": "DefeatDB",
  "defeat-canvas": "DefeatCanvas",
  "defeat-music": "DefeatMusic",
  "defeat-linked": "DefeatLinked",
  "defeat-minecraft": "DefeatMinecraft",
} as const;
type Base = keyof typeof REPOS;
const load = createRequire(import.meta.url);

const sim = await createSim({ files: { dir: join(root, "reference/examples"), url: "/examples" } });
writeFileSync(join(root, "reference/world.json"), `${JSON.stringify(worldJson(), null, 2)}\n`);

const guides = flag("--guides") ?? join(root, "reference/guides");
const results: (Result & { file: string })[] = [];
for (const pkg of readdirSync(guides))
  for (const file of readdirSync(join(guides, pkg))) {
    const path = join(guides, pkg, file);
    const data = JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown[]>;
    let changed = false;
    const base = pkg.replace(/-events$/, "") as Base;
    const repo = REPOS[base];
    for (const [key, items] of Object.entries(data))
      for (const [index, item] of items.entries()) {
        if (typeof item !== "object" || !`${pkg}/${file} ${key}#${index}`.includes(filter)) continue;
        const DefeatScript = load(
          join(
            defeat,
            repo === "DefeatScript" ? "DefeatScript/dist/index.js" : `${repo}/node_modules/@bydefeat/defeatscript/dist/index.js`,
          ),
        );
        const extension = base === "defeatscript" ? undefined : { base, module: load(join(defeat, repo, "dist/index.js")) };
        const r = await sim.runExample(item as Example, { pkg, key, index, DefeatScript, extension });
        results.push({ ...r, file });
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
await sim.close();
process.exit(0);
