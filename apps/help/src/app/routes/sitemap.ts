import { site } from "~/config/site";
import { source } from "~/lib/source";

export function loader() {
  const urls = new Set(["/", ...source.getPages().map((p) => p.url)]);
  const body = [...urls].map((u) => `<url><loc>${site.url}${u}</loc></url>`).join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`,
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    },
  );
}
