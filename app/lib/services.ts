import type { MDXContent } from 'mdx/types';
import type { Lang } from '../i18n';

type Mod = { default: MDXContent };
const mods = import.meta.glob<Mod>('../content/services/*/*.mdx', { eager: true });

const byLang: Record<string, Partial<Record<Lang, MDXContent>>> = {};
for (const [path, mod] of Object.entries(mods)) {
  const [, lang, slug] = path.match(/services\/(\w+)\/([\w-]+)\.mdx$/)!;
  (byLang[slug] ??= {})[lang as Lang] = mod.default;
}

export function getServiceContent(slug: string, lang: Lang) {
  const e = byLang[slug];
  const Content = e?.[lang] ?? e?.vi;
  return Content ? { Content, fallback: !e?.[lang] } : null;
}
