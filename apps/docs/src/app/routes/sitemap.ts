import { site } from "~/config/site";
import nav from "~/generated/nav.json";
import { source } from "~/lib/source";

export function loader() {
  const urls = new Set(["/", ...source.getPages("vi").map((p) => p.url)]);
  for (const [pkg, tabs] of Object.entries(nav.nav.vi))
    for (const [tab, names] of Object.entries(tabs as Record<string, string[]>)) {
      urls.add(`/${pkg}/${tab}`);
      for (const n of names) if (!n.startsWith("---")) urls.add(`/${pkg}/${tab}/${n.replace(/^\$/, "").toLowerCase()}`);
    }
  const body = [...urls].map((u) => `<url><loc>${site.url}${u}</loc></url>`).join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`,
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    },
  );
}
