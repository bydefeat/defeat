// Compiles MDX files the way the site does, to catch syntax errors without a full build.
// usage: node apps/docs/scripts/check-mdx.mjs <file-or-dir>...
import { compile } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const files = [];
const walk = (p) => (statSync(p).isDirectory() ? readdirSync(p).forEach((f) => walk(join(p, f))) : p.endsWith(".mdx") && files.push(p));
process.argv.slice(2).forEach(walk);
let bad = 0;
for (const f of files) {
  const src = readFileSync(f, "utf8");
  const m = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) {
    console.log(`${f}: missing frontmatter`);
    bad++;
    continue;
  }
  for (const line of m[1].split("\n"))
    if (/^description: [^"]/.test(line) && line.includes(": ", 13)) {
      console.log(`${f}: unquoted description with colon`);
      bad++;
    }
  try {
    await compile(src.slice(m[0].length), { remarkPlugins: [remarkGfm] });
  } catch (e) {
    console.log(`${f}: ${e.message}`);
    bad++;
  }
}
console.log(`${files.length} files, ${bad} problems`);
