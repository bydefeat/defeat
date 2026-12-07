import type { Group, Page } from "@defeat/docs-kit/content";
import { slugify } from "./search";

export type Kind = "product" | "service" | "general";

type Front = Page & { group?: string; popular?: boolean; kind?: Kind; logo?: string };

export type Article = Front & { section: string; space: Space };
export type Section = { title: string; slug: string; articles: Article[] };
export type Space = {
  slug: string;
  title: string;
  description?: string;
  kind: Kind;
  logo?: string;
  sections: Section[];
  articles: Article[];
};

export const KINDS: { kind: Kind; label: string }[] = [
  { kind: "product", label: "Sản phẩm" },
  { kind: "service", label: "Dịch vụ" },
  { kind: "general", label: "Chủ đề chung" },
];

export function toSpaces(groups: Group[]): Space[] {
  return groups
    .filter((g) => g.slug)
    .map((g) => {
      const pages = g.pages as Front[];
      const index = pages.find((p) => p.slug === g.slug);
      const space: Space = {
        slug: g.slug,
        title: g.title,
        description: index?.description,
        kind: index?.kind ?? "general",
        logo: index?.logo,
        sections: [],
        articles: [],
      };
      for (const p of pages) {
        if (p === index) continue;
        const title = p.group ?? "Khác";
        let section = space.sections.find((s) => s.title === title);
        if (!section) space.sections.push((section = { title, slug: slugify(title), articles: [] }));
        section.articles.push({ ...p, section: title, space });
      }
      space.articles = space.sections.flatMap((s) => s.articles);
      return space;
    });
}

export const byKind = (spaces: Space[]) =>
  KINDS.map((k) => ({ ...k, spaces: spaces.filter((s) => s.kind === k.kind) })).filter((k) => k.spaces.length);
