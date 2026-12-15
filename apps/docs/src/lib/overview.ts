import type { Folder, Item, Node } from "fumadocs-core/page-tree";
import type { ReactNode } from "react";

export const text = (n: ReactNode) => (typeof n === "string" ? n : "");

export const folderUrl = (f: Folder) =>
  f.index?.url ?? f.children.find((c): c is Item => c.type === "page" && c.url.split("/").length === 2)?.url;

export type OverviewPage = { name: string; url: string; description?: string };
export type OverviewGroup = { title: string; pages: OverviewPage[] };

export function groupFolder(folder: Folder, describe: (url: string) => string | undefined, indexUrl?: string): OverviewGroup[] {
  const groups: OverviewGroup[] = [];
  const push = (node: Node) => {
    if (node.type === "separator") groups.push({ title: text(node.name), pages: [] });
    else if (node.type === "page") {
      if (node.url === folder.index?.url || node.url === indexUrl) return;
      if (!groups.length) groups.push({ title: "", pages: [] });
      groups.at(-1)!.pages.push({ name: text(node.name), url: node.url, description: describe(node.url) });
    } else node.children.forEach(push);
  };
  folder.children.forEach(push);
  return groups.filter((g) => g.pages.length);
}
