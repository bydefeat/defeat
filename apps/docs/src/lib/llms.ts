import nav from "~/generated/nav.json";
import { catalog } from "~/lib/catalog";
import { LANGS, type Lang } from "~/lib/i18n";
import { source } from "~/lib/source";

type Page = ReturnType<typeof source.getPages>[number];

const md = (page: Page, lang: Lang) => `/llms.mdx${lang === "vi" ? "" : `/${lang}`}${page.url}.md`;

/** One page as Markdown */
export const pageMarkdown = async (page: Page) => `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`;

/** llms.txt: the guides of each package, and where the reference is */
export function index() {
  const lines = ["# DefeatScript documentation", "", "> Guides and reference for DefeatScript, DefeatDB, DefeatCanvas and DefeatLSP.", ""];
  for (const lang of LANGS)
    for (const pkg of catalog) {
      lines.push(`## ${pkg.title} (${lang})`, "");
      for (const p of source.getPages(lang).filter((p) => p.slugs[0] === pkg.slug))
        lines.push(`- [${p.data.title}](${md(p, lang)}): ${p.data.description ?? ""}`);
      for (const tab of Object.keys(nav.nav[lang][pkg.slug as keyof (typeof nav.nav)["vi"]] ?? {}))
        lines.push(`- Reference: /${pkg.slug}/${tab}`);
      lines.push("");
    }
  return lines.join("\n");
}

/** llms-full.txt: every guide page in full, in one language */
export async function full(lang: Lang) {
  return (await Promise.all(source.getPages(lang).map(pageMarkdown))).join("\n\n");
}
