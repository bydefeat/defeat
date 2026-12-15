import type { Folder, Item, Node, Root } from "fumadocs-core/page-tree";

export const folderUrl = (f: Folder): string | undefined => {
  if (f.index) return f.index.url;
  for (const c of f.children) {
    if (c.type === "page") return c.url;
    if (c.type === "folder") {
      const u = folderUrl(c);
      if (u) return u;
    }
  }
};

export const tabsOf = (tree: Root) => tree.children.filter((n): n is Folder => n.type === "folder" && !!n.root);

export const contains = (node: Node, url: string): boolean =>
  node.type === "page"
    ? node.url === url
    : node.type === "folder"
      ? node.index?.url === url || node.children.some((c) => contains(c, url))
      : false;

export function trail(nodes: Node[], url: string): Folder[] {
  for (const n of nodes) {
    if (n.type !== "folder") continue;
    if (n.index?.url === url) return [n];
    const inner = trail(n.children, url);
    if (inner.length || n.children.some((c) => c.type === "page" && c.url === url)) return [n, ...inner];
  }
  return [];
}

export function flatten(nodes: Node[]): Item[] {
  return nodes.flatMap((n) =>
    n.type === "page" ? [n] : n.type === "folder" ? [...(n.index ? [n.index] : []), ...flatten(n.children)] : [],
  );
}
