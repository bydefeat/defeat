import type { Folder, Node } from "fumadocs-core/page-tree";

export type OverviewPage = { name: string; url: string; description?: string };
export type OverviewGroup = { title: string; pages: OverviewPage[] };

export function groupFolder(folder: Folder, describe: (url: string) => string | undefined): OverviewGroup[] {
  const groups: OverviewGroup[] = [];
  const push = (node: Node) => {
    if (node.type === "separator") groups.push({ title: String(node.name ?? ""), pages: [] });
    else if (node.type === "page") {
      if (node.url === folder.index?.url) return;
      if (!groups.length) groups.push({ title: "", pages: [] });
      groups.at(-1)!.pages.push({ name: String(node.name), url: node.url, description: describe(node.url) });
    } else node.children.forEach(push);
  };
  folder.children.forEach(push);
  return groups.filter((g) => g.pages.length);
}
