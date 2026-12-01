import type { MDXContent } from 'mdx/types';
import type { Lang } from '../i18n';

export type ProductCategory = 'source-code' | 'saas' | 'solution' | 'template';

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
  draft?: boolean;
};

type Mod = { default: MDXContent; meta: ProductMeta };
const mods = import.meta.glob<Mod>('../content/products/*/*.mdx', { eager: true });

const byLang: Record<string, Partial<Record<Lang, Mod>>> = {};
for (const [path, mod] of Object.entries(mods)) {
  const [, lang, slug] = path.match(/products\/(\w+)\/([\w-]+)\.mdx$/)!;
  if (mod.meta.draft && !import.meta.env.DEV) continue;
  (byLang[slug] ??= {})[lang as Lang] = mod;
}

export const PRODUCT_SLUGS = Object.keys(byLang).sort((a, b) => (byLang[a].vi?.meta.order ?? 100) - (byLang[b].vi?.meta.order ?? 100));

export function getProduct(slug: string | undefined, lang: Lang) {
  const entry = slug ? byLang[slug] : undefined;
  const mod = entry?.[lang] ?? entry?.vi;
  return mod ? { slug: slug!, meta: mod.meta, Content: mod.default, fallback: !entry?.[lang] } : null;
}

export const listProducts = (lang: Lang) => PRODUCT_SLUGS.map((s) => getProduct(s, lang)!);
