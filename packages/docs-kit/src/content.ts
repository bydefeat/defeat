import type { MDXContent } from "mdx/types";

export type Frontmatter = { title: string; description?: string; order?: number };
export type MdxModule = { default: MDXContent; frontmatter: Frontmatter };
export type Page = Frontmatter & { slug: string; Content: MDXContent };
export type Site = { name: string; description: string; locale: string };

export function toPages(modules: Record<string, MdxModule>): Page[] {
  return Object.entries(modules)
    .map(([file, m]) => ({
      ...m.frontmatter,
      slug: file.replace(/^.*\/content\//, "").replace(/\.mdx$/, "").replace(/(^|\/)index$/, ""),
      Content: m.default,
    }))
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.title.localeCompare(b.title));
}

export const findPage = (pages: Page[], slug: string) => pages.find((p) => p.slug === slug.replace(/^\/+|\/+$/g, ""));

export function pageMeta(site: Site, pages: Page[], slug: string) {
  const page = findPage(pages, slug);
  return [
    { title: page && page.slug ? `${page.title} | ${site.name}` : site.name },
    { name: "description", content: page?.description ?? site.description },
  ];
}
