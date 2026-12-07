import type { Group, Page } from "@defeat/docs-kit/content";

export type HelpPage = Page & { popular?: boolean };
export type Entry = HelpPage & { group: Group };

export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-white/50";

export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

/** Pages of a group without the group's own index page (and without the home page). */
export const articles = (g: Group): HelpPage[] => g.pages.filter((p) => p.slug !== g.slug);

/** Every page except home, in sidebar order, each with its group. */
export const entries = (groups: Group[]): Entry[] =>
  groups.flatMap((g) => [...g.pages.filter((p) => p.slug && p.slug === g.slug), ...articles(g)].map((p) => ({ ...p, group: g })));

export function search(list: Entry[], query: string) {
  const q = normalize(query.trim());
  return q ? list.filter((p) => normalize(`${p.title} ${p.description ?? ""} ${p.group.title}`).includes(q)) : [];
}

export const groupTitle = (g: Group) => g.title || "Khác";

/** Heading text to an ASCII id: "Thanh toán" -> "thanh-toan". */
export const slugify = (s: string) => normalize(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
