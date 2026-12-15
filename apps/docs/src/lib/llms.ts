import { catalog } from "~/lib/catalog";
import { LANGS, type Lang } from "~/lib/i18n";
import { source } from "~/lib/source";

type Page = ReturnType<typeof source.getPages>[number];

const GUIDE = (page: Page) => page.slugs[1] === "guide";

/** One page as Markdown */
export const pageMarkdown = async (page: Page) => `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`;

/** llms.txt: the guides of each package, and where the reference is */
export function index() {
  const lines = ["# DefeatScript documentation", "", "> Guides and reference for DefeatScript, DefeatDB, DefeatCanvas and DefeatLSP.", ""];
  for (const lang of LANGS)
    for (const pkg of catalog) {
      const pages = source.getPages(lang).filter((p) => p.slugs[0] === pkg.slug);
      lines.push(`## ${pkg.title} (${lang})`, "");
      for (const p of pages.filter(GUIDE)) lines.push(`- [${p.data.title}](/llms.mdx${p.url}.md): ${p.data.description ?? ""}`);
      const reference = pages.filter((p) => !GUIDE(p)).length;
      if (reference)
        lines.push(
          `- Reference: ${reference} pages under ${pages
            .find((p) => !GUIDE(p))
            ?.url.split("/")
            .slice(0, -1)
            .join("/")}`,
        );
      lines.push("");
    }
  return lines.join("\n");
}

/** llms-full.txt: every guide page in full, in one language */
export async function full(lang: Lang) {
  const pages = source.getPages(lang).filter(GUIDE);
  return (await Promise.all(pages.map(pageMarkdown))).join("\n\n");
}
