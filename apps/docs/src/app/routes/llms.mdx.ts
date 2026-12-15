import { pageMarkdown } from "~/lib/llms";
import { source } from "~/lib/source";
import type { Route } from "./+types/llms.mdx";

export async function loader({ params }: Route.LoaderArgs) {
  const parts = (params["*"] ?? "").replace(/\.md$/, "").split("/").filter(Boolean);
  const page = source.getPage(parts);
  if (!page) return new Response(null, { status: 404 });
  return new Response(await pageMarkdown(page), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
