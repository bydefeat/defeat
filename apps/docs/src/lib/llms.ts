import nav from "~/generated/nav.json";
import { functionChunk, isGenerated, NAV, pageSlug, TAB_TITLES } from "~/components/shell";
import { catalog, packageOf } from "~/lib/catalog";
import { replyText } from "~/lib/discord";
import { chunk, T, type Enum, type Event, type Fn, type GuideBlock } from "~/lib/reference";
import { source } from "~/lib/source";

type Page = ReturnType<typeof source.getPages>[number];

const md = (page: Page) => `/llms.mdx${page.url}.md`;

export const pageMarkdown = async (page: Page) => `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`;

export function index() {
  const lines = [
    "# DefeatScript documentation",
    "",
    "> Guides and reference for DefeatScript, DefeatDB, DefeatCanvas, DefeatMusic, DefeatLinked, DefeatMinecraft, DefeatLSP, DefeatMCP and DefeatStudio.",
    "",
  ];
  for (const pkg of catalog) {
    lines.push(`## ${pkg.title}`, "");
    for (const p of source.getPages().filter((p) => p.slugs[0] === pkg.slug))
      lines.push(`- [${p.data.title}](${md(p)}): ${p.data.description ?? ""}`);
    for (const tab of Object.keys(nav.nav[pkg.slug as keyof typeof nav.nav] ?? {})) lines.push(`- Reference: /${pkg.slug}/${tab}`);
    lines.push("");
  }
  return lines.join("\n");
}

export async function full() {
  return (await Promise.all(source.getPages().map(pageMarkdown))).join("\n\n");
}

const fence = (code: string) => `\`\`\`defeatscript\n${code}\n\`\`\``;
const cell = (s = "") => s.replaceAll("|", "\\|").replaceAll("\n", " ");
const guideMd = (blocks: GuideBlock[] = []) =>
  blocks.map((b) =>
    typeof b === "string"
      ? b
      : `${fence(b.code)}\n\nInput: \`${b.input}\`\n\nOutput:\n\n\`\`\`\n${b.reply ? b.reply.map(replyText).join("\n\n") : b.output}\n\`\`\``,
  );

function fnMarkdown(fn: Fn, url: string) {
  const out = [`# ${fn.name} (${url})`, "", fn.description ?? fn.summary, "", "## Usage", "", fence(fn.usage)];
  if (fn.tier === "unsafe" || fn.tier === "admin") out.push("", `**${fn.tier === "unsafe" ? "Unsafe" : "Admin"}:** ${T[fn.tier]}`);
  if (fn.args.length)
    out.push(
      "",
      "## Arguments",
      "",
      "| Name | Type | Required | Description |",
      "| --- | --- | --- | --- |",
      ...fn.args.map(
        (a) =>
          `| ${a.rest ? "..." : ""}${a.name} | ${a.enum ?? a.kind} | ${a.optional ? "No" : "Yes"} | ${cell(a.description)}${a.values?.length ? ` One of: ${a.values.join(", ")}.` : ""} |`,
      ),
    );
  if (fn.output || fn.returns) out.push("", "## Output", "", [fn.output && `\`${fn.output}\``, fn.returns].filter(Boolean).join(": "));
  if (fn.example) out.push("", "## Example", "", fence(fn.example));
  if (fn.guide?.length) out.push("", "## Guide", "", guideMd(fn.guide).join("\n\n"));
  out.push("", `Source: ${fn.source}`);
  return out.join("\n");
}

function eventMarkdown(e: Event, url: string, pkg: string) {
  const out = [
    `# ${e.name} (${url})`,
    "",
    e.description ?? e.summary,
    "",
    `Dispatch: ${e.dispatch ? `\`${e.dispatch}\`` : T.byDefeat(packageOf(pkg)?.title ?? pkg)}`,
  ];
  if (e.intents.length) out.push("", `Intents: ${e.intents.join(", ")}`);
  if (e.guide?.length) out.push("", "## Guide", "", guideMd(e.guide).join("\n\n"));
  return out.join("\n");
}

const enumMarkdown = (e: Enum, url: string) =>
  [
    `# ${e.name} (${url})`,
    "",
    "## Values",
    "",
    ...e.values.map((v) => `- \`${v}\``),
    ...(e.usedBy.length ? ["", "## Used by", "", ...e.usedBy.map((n) => `- ${n}`)] : []),
  ].join("\n");

export async function referenceMarkdown([pkg, tab, slug, ...rest]: string[]) {
  if (!pkg || !isGenerated(tab) || rest.length || !NAV[pkg]?.[tab]?.length) return;
  const url = `/${pkg}/${tab}${slug ? `/${slug}` : ""}`;
  const title = `${packageOf(pkg)?.title ?? pkg} ${TAB_TITLES[tab]}`;
  if (!slug) {
    const names = NAV[pkg][tab].filter((n) => !n.startsWith("---"));
    return [`# ${title} (${url})`, "", ...names.map((n) => `- [${n}](/llms.mdx${url}/${pageSlug(n)}.md)`)].join("\n");
  }
  if (tab === "functions") {
    const group = functionChunk(pkg, slug);
    const fns = group === undefined ? undefined : await chunk<Record<string, Fn>>(`${pkg}/functions/${group}`);
    return fns?.[slug] && fnMarkdown(fns[slug], url);
  }
  const list = await chunk<(Event | Enum)[]>(`${pkg}/${tab}`);
  const item = list?.find((x) => pageSlug(x.name) === slug);
  if (!item) return;
  return tab === "events" ? eventMarkdown(item as Event, url, pkg) : enumMarkdown(item as Enum, url);
}
