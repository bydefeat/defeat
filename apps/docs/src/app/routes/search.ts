import { createFromSource } from "fumadocs-core/search/server";
import { source } from "~/lib/source";

// The guides are indexed in full; the generated reference pages (one per function, event and enum,
// in every language) by title and description only, or the static index would be tens of MB.
const server = createFromSource(source, {
  async buildIndex(page) {
    const base = { title: page.data.title, description: page.data.description, url: page.url, id: `${page.locale}:${page.url}` };
    if (page.slugs[1] !== "guide") return { ...base, structuredData: { headings: [], contents: [] } };
    const { structuredData } = await page.data.load();
    return { ...base, structuredData };
  },
});

export async function loader() {
  return server.staticGET();
}
