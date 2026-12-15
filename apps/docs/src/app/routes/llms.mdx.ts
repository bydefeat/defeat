import { pageMarkdown } from "~/lib/llms";
import { source } from "~/lib/source";
import type { Route } from "./+types/llms.mdx";

export async function loader({ params }: Route.LoaderArgs) {
  const parts = (params["*"] ?? "").replace(/\.md$/, "").split("/").filter(Boolean);
  const [lang, slugs] = parts[0] === "en" ? (["en", parts.slice(1)] as const) : (["vi", parts] as const);
  const page = source.getPage(slugs, lang);
  if (!page) return new Response(null, { status: 404 });
  return new Response(await pageMarkdown(page), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
