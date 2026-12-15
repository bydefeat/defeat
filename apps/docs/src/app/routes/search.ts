import { createSearchAPI } from "fumadocs-core/search/server";
import { catalog } from "~/lib/catalog";
import { LANGS, type Lang } from "~/lib/i18n";
import type { Enum, Event, FnGroup } from "~/lib/reference";
import type { Route } from "./+types/search";
import { source } from "~/lib/source";

const REF = import.meta.glob("../../generated/ref/**/{index,events,enums}.json", { import: "default", eager: true }) as Record<
  string,
  unknown
>;
const ref = <T>(path: string) => REF[`../../generated/ref/${path}.json`] as T | undefined;
const slug = (name: string) => name.replace(/^\$/, "").toLowerCase();
const empty = { headings: [], contents: [] };

// One index per language, so the browser only downloads its own. The guides are indexed in full; the reference
// (a page per function, event and enum) by title and summary only.
function indexes(locale: Lang) {
  return async () => {
    const out = [];
    for (const page of source.getPages(locale)) {
      const { structuredData } = await page.data.load();
      out.push({ id: page.url, title: page.data.title, description: page.data.description, url: page.url, structuredData });
    }
    for (const { slug: pkg } of catalog) {
      const add = (url: string, title: string, description?: string) =>
        out.push({ id: url, title, description, url, structuredData: empty });
      for (const g of ref<FnGroup[]>(`${locale}/${pkg}/functions/index`) ?? [])
        for (const [name, summary] of g.fns) add(`/${pkg}/functions/${slug(name)}`, name, summary);
      for (const e of ref<Event[]>(`${locale}/${pkg}/events`) ?? []) add(`/${pkg}/events/${e.name.toLowerCase()}`, e.name, e.summary);
      for (const e of ref<Enum[]>(`${locale}/${pkg}/enums`) ?? [])
        add(`/${pkg}/enums/${e.name.toLowerCase()}`, e.name, e.values.slice(0, 6).join(", "));
    }
    return out;
  };
}

const servers = Object.fromEntries(LANGS.map((l) => [l, createSearchAPI("advanced", { indexes: indexes(l) })]));

export async function loader({ params }: Route.LoaderArgs) {
  return servers[params.lang]?.staticGET() ?? new Response(null, { status: 404 });
}
