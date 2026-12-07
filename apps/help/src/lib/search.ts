export const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

export const slugify = (s: string) =>
  normalize(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export type Searchable = { title: string; description?: string; section: string; space: { title: string } };

export function search<T extends Searchable>(list: T[], query: string): T[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const inTitle = (a: T) => terms.filter((t) => normalize(a.title).includes(t)).length;
  return list
    .filter((a) => {
      const text = normalize(`${a.title} ${a.description ?? ""} ${a.section} ${a.space.title}`);
      return terms.every((t) => text.includes(t));
    })
    .sort((a, b) => inTitle(b) - inTitle(a));
}
