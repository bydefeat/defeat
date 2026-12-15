import { loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { createElement } from "react";
import { i18n } from "~/lib/i18n";
import { ICONS } from "~/lib/icons";
import { techTone } from "~/lib/tone";
import { z } from "zod";

export const docs = defineDocs({
  dir: "content",
  docs: {
    schema: pageSchema.extend({ kind: z.string().optional(), popular: z.boolean().optional() }),
    postprocess: { includeProcessedMarkdown: true },
  },
});

export function icon(name?: string) {
  if (!name) return;
  if (name.startsWith("/")) return <img src={name} alt="" className={`size-4 shrink-0 object-contain ${techTone(name)}`} />;
  if (name in ICONS) return createElement(ICONS[name]);
}

export const source = loader({
  source: docs.toFumadocsSource(),
  baseUrl: "/",
  i18n,
  icon,
});
