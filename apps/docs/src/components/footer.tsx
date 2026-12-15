import { DocFooter } from "@defeat/ui/components/doc-footer";
import { contact, urls } from "~/config/site";
import generated from "~/generated/nav.json";
import { catalog } from "~/lib/catalog";
import { strings, type Lang } from "~/lib/i18n";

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

export function Footer({ lang }: { lang: Lang }) {
  const t = strings(lang);
  const pages = generated.counts[lang] as Record<string, number>;
  return (
    <DocFooter
      shell="mx-auto w-full max-w-350 px-4 md:px-6"
      description={t.footer}
      columns={[
        {
          title: t.packages,
          items: catalog.map((p) => ({ name: p.title, url: `/${p.slug}/guide`, meta: pages[p.slug] })),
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
