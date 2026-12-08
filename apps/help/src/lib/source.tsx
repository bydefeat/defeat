import { llms, loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { icons } from "lucide-react";
import { createElement } from "react";
import { z } from "zod";

export const docs = defineDocs({
  dir: "content",
  docs: {
    schema: pageSchema.extend({
      kind: z.enum(["product", "service", "general"]).optional(),
      logo: z.string().optional(),
      order: z.number().optional(),
      popular: z.boolean().optional(),
    }),
    postprocess: { includeProcessedMarkdown: true },
  },
});

export function icon(name?: string) {
  if (!name) return;
  if (name.startsWith("/")) return <img src={name} alt="" className="size-full rounded-md object-cover" />;
  if (name in icons) return createElement(icons[name as keyof typeof icons]);
}

export const source = loader({
  source: docs.toFumadocsSource(),
  baseUrl: "/",
  icon,
});

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`,
  renderUrl: (item) => (/^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url),
});
