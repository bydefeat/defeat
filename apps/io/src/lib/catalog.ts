type Status = "current" | "deprecated" | "beta";
type InfraMeta = {
  title?: string;
  description?: string;
  icon?: string;
  framework?: string;
  language?: string;
  accent?: string;
  glow?: string;
  pages?: string[];
};
type VersionMeta = { title?: string; status?: Status; released?: string };

const INFRA = import.meta.glob<InfraMeta>("../../content/*/meta.json", { eager: true, import: "default" });
const VERSIONS = import.meta.glob<VersionMeta>("../../content/*/*/meta.json", { eager: true, import: "default" });
const ROOT = import.meta.glob<{ pages?: string[] }>("../../content/meta.json", { eager: true, import: "default" });

export type Version = { slug: string; title: string; status: Status; released?: string };
export type Infra = Omit<InfraMeta, "pages"> & { slug: string; title: string; versions: Version[] };

const slugOf = (path: string, depth: number) => path.split("/").slice(3, 3 + depth);

function build(): Infra[] {
  const all = Object.entries(INFRA).map(([path, meta]) => {
    const [slug] = slugOf(path, 1);
    const found = Object.entries(VERSIONS)
      .map(([p, v]) => [slugOf(p, 2), v] as const)
      .filter(([[infra]]) => infra === slug)
      .map(([[, version], v]) => ({ slug: version, title: v.title ?? version, status: v.status ?? "current", released: v.released }));
    const order = meta.pages ?? [];
    found.sort((a, b) => (order.indexOf(a.slug) + 1 || 99) - (order.indexOf(b.slug) + 1 || 99) || b.slug.localeCompare(a.slug));
    return { ...meta, pages: undefined, slug, title: meta.title ?? slug, versions: found };
  });
  const order = Object.values(ROOT)[0]?.pages ?? [];
  return all.sort((a, b) => (order.indexOf(a.slug) + 1 || 99) - (order.indexOf(b.slug) + 1 || 99));
}

export const catalog = build();

export const latest = (infra: Infra) => infra.versions.find((v) => v.status === "current") ?? infra.versions[0];

export const STATUS: Record<Status, { label: string; tone: string }> = {
  current: { label: "Hiện hành", tone: "text-emerald-600 ring-emerald-500/30 bg-emerald-500/10 dark:text-emerald-400" },
  beta: { label: "Beta", tone: "text-amber-600 ring-amber-500/30 bg-amber-500/10 dark:text-amber-400" },
  deprecated: { label: "Lỗi thời", tone: "text-fd-muted-foreground ring-fd-border bg-fd-muted" },
};
