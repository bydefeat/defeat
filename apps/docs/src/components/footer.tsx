import { DocFooter } from "@defeat/ui/components/doc-footer";
import { contact, urls } from "~/config/site";
import { catalog } from "~/lib/catalog";
import { localize, strings, type Lang } from "~/lib/i18n";

const EN_LABELS = {
  resources: "Resources",
  contact: "Contact",
  support: "Send a support request",
  rights: "All rights reserved.",
  news: "News channel",
  llms: "llms.txt: docs index for AI",
  llmsFull: "llms-full.txt: all content for AI",
  sitemap: "sitemap.xml: site map",
};

export function Footer({ lang, pages }: { lang: Lang; pages: Record<string, number> }) {
  const t = strings(lang);
  return (
    <DocFooter
      shell="mx-auto w-full max-w-350 px-4 md:px-6"
      description={t.footer}
      columns={[
        {
          title: t.packages,
          items: catalog.map((p) => ({ name: p.title, url: localize(`/${p.slug}/guide`, lang), meta: pages[p.slug] })),
        },
      ]}
      resources={[
        ...t.resources.map(([text, key]) => ({ text, url: urls[key as keyof typeof urls] })),
        { text: "GitHub", url: contact.github },
      ]}
      labels={lang === "en" ? EN_LABELS : undefined}
    />
  );
}
