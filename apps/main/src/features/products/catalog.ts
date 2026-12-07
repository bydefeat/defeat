import type { MDXContent } from "mdx/types";
import { PRODUCT_SLUGS } from "~/config/pages";
import type { Locale } from "~/lib/i18n";

export const CATEGORIES = ["source-code", "saas", "solution", "template"] as const;
export type ProductCategory = (typeof CATEGORIES)[number];

export type ProductMeta = {
  title: string;
  summary: string;
  category: ProductCategory;
  cover?: string;
  coverAlt?: string;
  icon?: string;
  techStack: string[];
  features: string[];
  demoUrl?: string;
  listPriceVnd?: number;
  featured?: boolean;
  order?: number;
};

type Mod = { default: MDXContent; meta: ProductMeta };

// shortcut: eager glob bundles every product's MDX into both product routes; switch to per-slug lazy imports once the catalogue grows.
const mods = import.meta.glob<Mod>("../../content/products/*/*.mdx", { eager: true });
const load = (lang: string, slug: string): Mod | undefined => mods[`../../content/products/${lang}/${slug}.mdx`];

/** MDX exists in vi and en only; every other locale reads en and shows a notice. */
export function getProduct(slug: string | undefined, locale: Locale) {
  if (!slug || !(PRODUCT_SLUGS as readonly string[]).includes(slug)) return null;
  const lang = locale === "vi" ? "vi" : "en";
  const mod = load(lang, slug) ?? load(lang === "vi" ? "en" : "vi", slug);
  if (!mod) return null;
  return { slug, meta: mod.meta, Content: mod.default, fallback: !load(locale, slug) };
}

export type Product = NonNullable<ReturnType<typeof getProduct>>;

export const listProducts = (locale: Locale) =>
  PRODUCT_SLUGS.map((s) => getProduct(s, locale))
    .filter((p): p is Product => p !== null)
    .sort((a, b) => (a.meta.order ?? 100) - (b.meta.order ?? 100));

export const formatVnd = (amount: number, locale: Locale) =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(amount);
