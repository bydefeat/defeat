import { loader } from "fumadocs-core/source";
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
