import { llms, loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { flowIcon, type FlowIcon } from "@defeat/ui/lib/flow-icons";
import { createElement } from "react";
import { ICONS } from "~/lib/icons";
import { techTone } from "~/lib/tone";

export const docs = defineDocs({
  dir: "content",
  docs: {
    schema: pageSchema,
    postprocess: { includeProcessedMarkdown: true },
  },
});

export function icon(name?: string) {
  if (!name) return;
  if (name.startsWith("flow:")) return <img src={flowIcon(name.slice(5) as FlowIcon)} alt="" className="size-4 shrink-0 object-contain" />;
  if (name.startsWith("/")) return <img src={name} alt="" className={`size-4 shrink-0 object-contain ${techTone(name)}`} />;
  if (name in ICONS) return createElement(ICONS[name]);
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
