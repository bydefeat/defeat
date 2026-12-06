import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

export type Page = { slug: string; file: string; title: string; description?: string; order?: number };
export type Group = { slug: string; title: string; order: number; pages: Page[] };

const byOrder = (a: { order?: number; title: string }, b: { order?: number; title: string }) =>
  (a.order ?? 99) - (b.order ?? 99) || a.title.localeCompare(b.title);

export function readPages(dir = "content"): Page[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const file = f.replace(/\\/g, "/");
      const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, f), "utf8"))?.[1];
      const fm = (head && parse(head)) || {};
      const slug = file.replace(/\.mdx$/, "").replace(/(^|\/)index$/, "");
      return { ...fm, slug, file, title: fm.title ?? slug };
    })
    .sort(byOrder);
}

export function readGroups(dir = "content"): Group[] {
  const groups = new Map<string, Group>();
  for (const page of readPages(dir)) {
    const key = page.file.includes("/") ? page.file.split("/")[0] : "";
    const group = groups.get(key) ?? { slug: key, title: key, order: key ? 99 : -1, pages: [] };
    if (key && page.file === `${key}/index.mdx`) Object.assign(group, { title: page.title, order: page.order ?? 99 });
    group.pages.push(page);
    groups.set(key, group);
  }
  return [...groups.values()].sort(byOrder);
}
