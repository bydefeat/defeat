import nav from "~/generated/nav.json";
import { catalog } from "~/lib/catalog";
import { source } from "~/lib/source";

type Page = ReturnType<typeof source.getPages>[number];

const md = (page: Page) => `/llms.mdx${page.url}.md`;

export const pageMarkdown = async (page: Page) => `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`;

export function index() {
  const lines = ["# DefeatScript documentation", "", "> Guides and reference for DefeatScript, DefeatDB, DefeatCanvas and DefeatLSP.", ""];
  for (const pkg of catalog) {
      lines.push(`## ${pkg.title}`, "");
      for (const p of source.getPages().filter((p) => p.slugs[0] === pkg.slug))
        lines.push(`- [${p.data.title}](${md(p)}): ${p.data.description ?? ""}`);
      for (const tab of Object.keys(nav.nav[pkg.slug as keyof typeof nav.nav] ?? {}))
        lines.push(`- Reference: /${pkg.slug}/${tab}`);
      lines.push("");
    }
  return lines.join("\n");
}

export async function full() {
  return (await Promise.all(source.getPages().map(pageMarkdown))).join("\n\n");
}
