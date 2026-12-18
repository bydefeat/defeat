import nav from "~/generated/nav.json";
import { functionChunk, isGenerated, NAV, pageSlug, TAB_TITLES, type Generated } from "~/components/shell";
import { site } from "~/config/site";
import { catalog, packageOf } from "~/lib/catalog";
import { replyText } from "~/lib/discord";
import { chunk, T, type Enum, type Event, type Fn, type FnGroup, type GuideBlock } from "~/lib/reference";
import { source } from "~/lib/source";

type Page = ReturnType<typeof source.getPages>[number];

const md = (page: Page) => `/llms.mdx${page.url}.md`;

export const pageMarkdown = async (page: Page) => `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`;

export function index() {
  const lines = [
    "# DefeatScript documentation",
    "",
    "> Guides and reference for DefeatScript, DefeatDB, DefeatCanvas, DefeatMusic, DefeatLinked, DefeatMinecraft, DefeatGiveaways, DefeatTopgg, DefeatLSP, DefeatMCP and DefeatStudio.",
    "",
    `Every link below is a Markdown page of ${site.url}. ${site.url}/llms-full.txt has all of it in one file: every guide page, then every function, event and enum.`,
    "",
  ];
  for (const pkg of catalog) {
    lines.push(`## ${pkg.title}`, "");
    for (const p of source.getPages().filter((p) => p.slugs[0] === pkg.slug))
      lines.push(`- [${p.data.title}](${md(p)}): ${p.data.description ?? ""}`);
    for (const tab of Object.keys(nav.nav[pkg.slug as keyof typeof nav.nav] ?? {}) as Generated[])
      lines.push(`- [${pkg.title} ${TAB_TITLES[tab]}](/llms.mdx/${pkg.slug}/${tab}.md): the list, each with a link to its page`);
    lines.push("");
  }
  return lines.join("\n");
}

export async function full() {
  const reference = Object.entries(NAV).flatMap(([pkg, tabs]) =>
    (Object.keys(tabs) as Generated[]).flatMap((tab) =>
      (tabs[tab] ?? []).filter((n) => !n.startsWith("---")).map((n) => referenceMarkdown([pkg, tab, pageSlug(n)])),
    ),
  );
  return [...(await Promise.all(source.getPages().map(pageMarkdown))), ...(await Promise.all(reference)).filter(Boolean)].join("\n\n");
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
    const item = (n: string, summary?: string) => `- [${n}](/llms.mdx${url}/${pageSlug(n)}.md)${summary ? `: ${summary}` : ""}`;
    if (tab === "functions") {
      const groups = (await chunk<FnGroup[]>(`${pkg}/functions/index`)) ?? [];
      const names = groups.flatMap((g) => g.fns.map(([n]) => pageSlug(n)));
      const files = [...new Set(names.map((s) => functionChunk(pkg, s)).filter((g) => g !== undefined))];
      const fns = Object.assign({}, ...(await Promise.all(files.map((g) => chunk<Record<string, Fn>>(`${pkg}/functions/${g}`))))) as Record<string, Fn>;
      const usage = (n: string) => fns[pageSlug(n)]?.usage.split("\n").at(-1);
      return [
        `# ${title} (${url})`,
        "",
        "Each line: the function, its usage (argument names, ? = optional, ... = repeated) and what it does.",
        ...groups.flatMap((g) => [
          "",
          ...(g.title ? [`## ${g.title}`, ""] : []),
          ...g.fns.map(([n, s]) => item(n, usage(n) ? `\`${usage(n)}\` ${s}` : s)),
        ]),
      ].join("\n");
    }
    const list = (await chunk<(Event | Enum)[]>(`${pkg}/${tab}`)) ?? [];
    return [`# ${title} (${url})`, "", ...list.map((x) => item(x.name, "summary" in x ? x.summary : x.values.join(", ")))].join("\n");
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
