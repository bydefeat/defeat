import type { TOCItemType } from "fumadocs-core/toc";
import { Callout } from "fumadocs-ui/components/callout";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock.core";
import { Heading } from "fumadocs-ui/components/heading";
import { MarkdownCopyButton, ViewOptionsPopover } from "fumadocs-ui/layouts/spacious/page";
import { HeroFibers } from "@defeat/ui/components/hero-fibers";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@defeat/ui/components/hover-card";
import { buttonVariants } from "fumadocs-ui/components/ui/button";
import { useCopyButton } from "fumadocs-ui/utils/use-copy-button";
import { Check, Clipboard } from "lucide-react";
import { Fragment, Suspense, use, type ReactNode } from "react";
import { data, Link } from "react-router";
import { DocShell, generatedFolder, isGenerated, functionChunk, NAV, pageSlug, TAB_TITLES, type Generated } from "~/components/shell";
import { site } from "~/config/site";
import { packageOf } from "~/lib/catalog";
import { ArgInfo, Badge, Text } from "~/components/arg-info";
import { ChatPreview, PreviewProvider } from "@bydefeat/defeat.preview";
import { asset, world } from "~/lib/discord";
import { dsHighlighter } from "~/lib/highlighter";
import { chunk, T, type Enum, type Event, type Fn, type FnGroup, type GuideBlock } from "~/lib/reference";
import type { Route } from "./+types/reference";

const tabOf = (pathname: string) => pathname.split("/")[2]?.replace(/\.data$/, "") as Generated;
const nameOf = (pkg: string, tab: Generated, slug?: string) =>
  slug ? NAV[pkg]?.[tab]?.find((n) => !n.startsWith("---") && pageSlug(n) === slug) : undefined;

const chunkOf = (pkg: string, tab: Generated, slug?: string) =>
  tab === "functions" ? `${pkg}/functions/${slug ? functionChunk(pkg, slug) : "index"}` : `${pkg}/${tab}`;

async function load({ params, request }: Route.LoaderArgs | Route.ClientLoaderArgs) {
  const tab = tabOf(new URL(request.url).pathname);
  const pkg = params.pkg;
  const known = isGenerated(tab) && NAV[pkg]?.[tab]?.length;
  if (!known || (params.name && !nameOf(pkg, tab, params.name))) throw data(null, { status: 404 });
  const loaded = await chunk<Record<string, Fn> | (Event | Enum)[]>(chunkOf(pkg, tab, params.name));
  const slug = params.name;
  const item = !slug || !loaded ? undefined : Array.isArray(loaded) ? loaded.find((x) => pageSlug(x.name) === slug) : loaded[slug];
  const description = !item ? undefined : "summary" in item ? item.summary : `Values: ${item.values.join(", ")}`;
  return { pkg, tab, slug, description };
}

export const loader = load;
export const clientLoader = load;

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [];
  const title = nameOf(loaderData.pkg, loaderData.tab, loaderData.slug) ?? TAB_TITLES[loaderData.tab];
  const path = `/${loaderData.pkg}/${loaderData.tab}${loaderData.slug ? `/${loaderData.slug}` : ""}`;
  return [
    { title: `${title} · ${packageOf(loaderData.pkg)?.title ?? ""} | ${site.name}` },
    ...(loaderData.description ? [{ name: "description", content: loaderData.description }] : []),
    { tagName: "link", rel: "alternate", type: "text/markdown", href: `/llms.mdx${path}.md` },
  ];
}

const THEMES = { themes: { light: "github-light", dark: "github-dark" } };

function Code({ children, lines }: { children: string; lines?: boolean }) {
  return (
    <DynamicCodeBlock
      highlighter={dsHighlighter}
      lang="defeatscript"
      code={children}
      options={THEMES}
      codeblock={lines ? { "data-line-numbers": true } : undefined}
    />
  );
}

const toc = (items: [id: string, title: ReactNode][]): TOCItemType[] => items.map(([id, title]) => ({ url: `#${id}`, title, depth: 2 }));

function Page({
  pkg,
  tab,
  slug,
  ...props
}: { pkg: string; tab: Generated; slug?: string } & Omit<React.ComponentProps<typeof DocShell>, "pkg" | "tab" | "folder" | "url">) {
  const url = slug ? `/${pkg}/${tab}/${slug}` : `/${pkg}/${tab}`;
  const markdownUrl = `/llms.mdx${url}.md`;
  return (
    <DocShell
      pkg={pkg}
      tab={tab}
      folder={generatedFolder(pkg, tab)}
      url={url}
      actions={
        <>
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover markdownUrl={markdownUrl} />
        </>
      }
      {...props}
    />
  );
}

function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
  const [checked, onClick] = useCopyButton(() => navigator.clipboard.writeText(text));
  return (
    <div className="absolute top-2 right-2 z-2 rounded-lg text-fd-muted-foreground backdrop-blur-lg">
      <button
        type="button"
        data-checked={checked || undefined}
        aria-live="polite"
        onClick={onClick}
        className={buttonVariants({
          className: "hover:text-fd-accent-foreground data-checked:text-fd-accent-foreground",
          size: "icon-xs",
        })}
      >
        {checked ? <Check /> : <Clipboard />}
        <span className="sr-only">{checked ? done : label}</span>
      </button>
    </div>
  );
}

function ArgChip({ arg: a }: { arg: Fn["args"][number] }) {
  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <span
          tabIndex={0}
          className="cursor-help rounded-md border bg-fd-muted px-1.5 py-0.5 font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
        >
          {a.rest && "..."}
          {a.name}
          {a.optional && "?"}
        </span>
      </HoverCardTrigger>
      <HoverCardContent side="bottom" className="flex w-80 flex-col gap-2.5 border bg-fd-popover p-3.5 text-fd-popover-foreground">
        <ArgInfo arg={a} />
      </HoverCardContent>
    </HoverCard>
  );
}

function Usage({ fn, t }: { fn: Fn; t: typeof T }) {
  return (
    <div className="not-prose relative isolate my-6 overflow-hidden rounded-2xl border bg-fd-background">
      <HeroFibers />
      <CopyButton text={fn.usage} label={t.copy} done={t.copied} />
      <div className="relative flex min-h-48 items-center justify-center px-4 py-12">
        <code className="flex max-w-full flex-wrap items-center gap-x-1 gap-y-2 rounded-xl border bg-fd-background px-4 py-3 text-sm font-semibold shadow-sm">
          <span>{fn.name}</span>
          {fn.args.length > 0 && (
            <>
              <span>[</span>
              {fn.args.map((a, i) => (
                <Fragment key={i}>
                  {i > 0 && <span className="text-fd-muted-foreground">;</span>}
                  <ArgChip arg={a} />
                </Fragment>
              ))}
              <span>]</span>
            </>
          )}
        </code>
      </div>
    </div>
  );
}

function ArgsTable({ fn, pkg, t }: { fn: Fn; pkg: string; t: typeof T }) {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border">
      <table className="w-full min-w-xl text-sm">
        <thead>
          <tr className="text-left text-xs tracking-wide text-fd-muted-foreground uppercase">
            <th className="px-4 py-3 font-medium">{t.name}</th>
            <th className="px-4 py-3 font-medium">{t.type}</th>
            <th className="px-4 py-3 font-medium">{t.required}</th>
            <th className="px-4 py-3 font-medium">{t.description}</th>
          </tr>
        </thead>
        <tbody>
          {fn.args.map((a, i) => (
            <tr key={i} className="border-t align-top">
              <td className="px-4 py-3 font-medium whitespace-nowrap">
                {a.rest && <span className="text-fd-muted-foreground">...</span>}
                {a.name}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {a.enum ? (
                  <Link prefetch="intent" to={`/${pkg}/enums/${a.enum.toLowerCase()}`}>
                    <code className="rounded-md border bg-fd-muted px-1.5 py-0.5 text-xs font-semibold text-fd-primary hover:underline">
                      {a.enum}
                    </code>
                  </Link>
                ) : (
                  <Badge>{a.kind}</Badge>
                )}
              </td>
              <td className="px-4 py-3">
                <Badge tone={a.optional ? "muted" : "red"}>{a.optional ? t.no : t.yes}</Badge>
              </td>
              <td className="px-4 py-3 text-fd-muted-foreground [&_code]:rounded [&_code]:bg-fd-muted [&_code]:px-1 [&_code]:text-fd-foreground">
                <Text>{a.description}</Text>
                {a.values && (
                  <span className="mt-1.5 flex flex-wrap items-center gap-1">
                    <span>{t.oneOf}:</span>
                    {a.values.slice(0, 12).map((v) => (
                      <code key={v} className="text-xs">
                        {v}
                      </code>
                    ))}
                    {a.values.length > 12 && <span>…</span>}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FunctionPage({ pkg, slug }: { pkg: string; slug: string }) {
  const t = T;
  const fn = use(chunk<Record<string, Fn>>(chunkOf(pkg, "functions", slug)))?.[slug];
  if (!fn) return null;
  const npm = packageOf(pkg)?.npm;
  return (
    <Page
      pkg={pkg}
      tab="functions"
      slug={slug}
      title={fn.args.length ? `${fn.name}[]` : fn.name}
      description={fn.summary || `${t.function} ${fn.name}.`}
      toc={toc([
        ["usage", t.usage],
        ...(fn.args.length ? [["args", t.args] as [string, string]] : []),
        ...(fn.returns || fn.output ? [["returns", t.returns] as [string, string]] : []),
        ...(fn.guide?.length ? [["guide", t.guide] as [string, string]] : fn.example ? [["example", t.example] as [string, string]] : []),
      ])}
    >
      <div className="not-prose -mt-2 mb-8 flex flex-wrap items-center gap-2">
        {fn.module && (
          <Link prefetch="intent" to={`/${pkg}/functions#${fn.module}`} className="hover:opacity-80">
            <Badge tone="brand">{fn.moduleTitle}</Badge>
          </Link>
        )}
        {fn.args.length > 0 && (
          <Badge tone={fn.optionalBrackets ? "muted" : "red"}>{fn.optionalBrackets ? t.bracketsOptional : t.requiresBrackets}</Badge>
        )}
        {fn.tier === "unsafe" && <Badge tone="red">Unsafe</Badge>}
        {fn.tier === "admin" && <Badge tone="amber">Admin</Badge>}
        <a href={`https://www.npmjs.com/package/${npm}`} target="_blank" rel="noopener" className="hover:opacity-80">
          <Badge>{npm}</Badge>
        </a>
        <a href={fn.source} target="_blank" rel="noopener" className="ms-auto text-sm text-fd-muted-foreground hover:text-fd-foreground">
          {t.source} ↗
        </a>
      </div>
      {fn.description && fn.description !== fn.summary && (
        <p>
          <Text>{fn.description}</Text>
        </p>
      )}
      {(fn.tier === "unsafe" || fn.tier === "admin") && (
        <Callout type="warn">
          <strong>{fn.tier === "unsafe" ? "Unsafe" : "Admin"}:</strong> <Text>{t[fn.tier]}</Text>
        </Callout>
      )}
      <Heading as="h2" id="usage">
        {t.usage}
      </Heading>
      <Usage fn={fn} t={t} />
      {fn.optionalBrackets && fn.args.length > 0 && (
        <p>
          <Text>{t.optionalBrackets}</Text>
        </p>
      )}
      {fn.args.length > 0 && (
        <>
          <Heading as="h2" id="args">
            {t.args}
          </Heading>
          <ArgsTable fn={fn} pkg={pkg} t={t} />
        </>
      )}
      {(fn.returns || fn.output) && (
        <>
          <Heading as="h2" id="returns" className="mb-2">
            {t.returns}
          </Heading>
          {fn.output && <Badge>{fn.output}</Badge>}
          {fn.returns && (
            <p>
              <Text>{fn.returns}</Text>
            </p>
          )}
        </>
      )}
      {fn.guide?.length ? (
        <>
          <Heading as="h2" id="guide">
            {t.guide}
          </Heading>
          <Guide blocks={fn.guide} />
        </>
      ) : (
        fn.example && (
          <>
            <Heading as="h2" id="example">
              {t.example}
            </Heading>
            <Code>{fn.example}</Code>
          </>
        )
      )}
    </Page>
  );
}

function FunctionsIndex({ pkg }: { pkg: string }) {
  const t = T;
  const groups = use(chunk<FnGroup[]>(chunkOf(pkg, "functions"))) ?? [];
  const total = groups.reduce((n, g) => n + g.fns.length, 0);
  return (
    <Page
      pkg={pkg}
      tab="functions"
      title={t.functions}
      description={`${t.count(total)} ${packageOf(pkg)?.title}.`}
      toc={toc(groups.filter((g) => g.module).map((g) => [g.module, g.title]))}
    >
      <p>{t.functionsIntro}</p>
      {groups.map((g) => (
        <Fragment key={g.module}>
          {g.module && (
            <Heading as="h2" id={g.module}>
              {g.title}
            </Heading>
          )}
          <table>
            <thead>
              <tr>
                <th>{t.function}</th>
                <th>{t.description}</th>
              </tr>
            </thead>
            <tbody>
              {g.fns.map(([name, summary]) => (
                <tr key={name}>
                  <td>
                    <Link prefetch="intent" to={`/${pkg}/functions/${pageSlug(name)}`}>
                      <code>{name}</code>
                    </Link>
                  </td>
                  <td>
                    <Text>{summary}</Text>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Fragment>
      ))}
    </Page>
  );
}

function Guide({ blocks }: { blocks: GuideBlock[] }) {
  return blocks.map((block, i) =>
    typeof block === "string" ? (
      <p key={i}>
        <Text>{block}</Text>
      </p>
    ) : (
      <PreviewProvider key={i} world={world} labels={T} asset={asset} timeZone="UTC">
        <ChatPreview example={block} code={<Code lines>{block.code}</Code>} />
      </PreviewProvider>
    ),
  );
}

function Events({ pkg, slug }: { pkg: string; slug?: string }) {
  const t = T;
  const events = use(chunk<Event[]>(chunkOf(pkg, "events"))) ?? [];
  const e = slug ? events.find((x) => x.name.toLowerCase() === slug) : undefined;
  if (e)
    return (
      <Page
        pkg={pkg}
        tab="events"
        slug={slug}
        title={e.name}
        description={e.summary || `${t.event} ${e.name}.`}
        toc={toc([["usage", t.usage] as [string, string], ...(e.guide?.length ? [["guide", t.guide] as [string, string]] : [])])}
      >
        {e.description && (
          <p>
            <Text>{e.description}</Text>
          </p>
        )}
        <table>
          <thead>
            <tr>
              <th>{t.dispatch}</th>
              <th>{t.intents}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{e.dispatch ? <code>{e.dispatch}</code> : t.byDefeat(packageOf(pkg)?.title ?? pkg)}</td>
              <td>
                {e.intents.length
                  ? e.intents.map((i, j) => (
                      <Fragment key={i}>
                        {j > 0 && ", "}
                        <code>{i}</code>
                      </Fragment>
                    ))
                  : t.noIntents}
              </td>
            </tr>
          </tbody>
        </table>
        {e.intents.length > 0 && <p>{t.intentsAuto}</p>}
        <Heading as="h2" id="usage">
          {t.usage}
        </Heading>
        <p>
          <Text>{t.eventUsage}</Text>
        </p>
        <Code>{`client.addCommands({ type: "${e.name}", code: "$log[${e.name}]" })`}</Code>
        {e.guide?.length ? (
          <>
            <Heading as="h2" id="guide">
              {t.guide}
            </Heading>
            <Guide blocks={e.guide} />
          </>
        ) : null}
      </Page>
    );
  return (
    <Page
      pkg={pkg}
      tab="events"
      title={t.events}
      description={`${events.length} ${t.events.toLowerCase()} ${packageOf(pkg)?.title}.`}
      toc={[]}
    >
      <p>
        <Text>{t.eventsIntro}</Text>
      </p>
      <table>
        <thead>
          <tr>
            <th>{t.event}</th>
            <th>{t.description}</th>
            <th>{t.intents}</th>
          </tr>
        </thead>
        <tbody>
          {events.map((x) => (
            <tr key={x.name}>
              <td>
                <Link prefetch="intent" to={`/${pkg}/events/${x.name.toLowerCase()}`}>
                  <code>{x.name}</code>
                </Link>
              </td>
              <td>
                <Text>{x.summary}</Text>
              </td>
              <td>{x.intents.join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Page>
  );
}

function Enums({ pkg, slug }: { pkg: string; slug?: string }) {
  const t = T;
  const enums = use(chunk<Enum[]>(chunkOf(pkg, "enums"))) ?? [];
  const e = slug ? enums.find((x) => x.name.toLowerCase() === slug) : undefined;
  if (e)
    return (
      <Page
        pkg={pkg}
        tab="enums"
        slug={slug}
        title={e.name}
        description={`${t.enumCount(e.values.length)}: ${e.values.slice(0, 6).join(", ")}${e.values.length > 6 ? "…" : ""}`}
        toc={toc([["values", t.values], ...(e.usedBy.length ? [["used-by", t.usedBy] as [string, string]] : [])])}
      >
        <p>{t.enumsIntro}</p>
        <Heading as="h2" id="values">
          {t.values}
        </Heading>
        <ul>
          {e.values.map((v) => (
            <li key={v}>
              <code>{v}</code>
            </li>
          ))}
        </ul>
        {e.usedBy.length > 0 && (
          <>
            <Heading as="h2" id="used-by">
              {t.usedBy}
            </Heading>
            <ul>
              {e.usedBy.map((name) => (
                <li key={name}>
                  <Link prefetch="intent" to={`/${pkg}/functions/${pageSlug(name)}`}>
                    <code>{name}</code>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Page>
    );
  return (
    <Page pkg={pkg} tab="enums" title={t.enums} description={`${enums.length} enum ${packageOf(pkg)?.title}.`} toc={[]}>
      <p>{t.enumsIntro}</p>
      <table>
        <thead>
          <tr>
            <th>Enum</th>
            <th>{t.values}</th>
          </tr>
        </thead>
        <tbody>
          {enums.map((x) => (
            <tr key={x.name}>
              <td>
                <Link prefetch="intent" to={`/${pkg}/enums/${x.name.toLowerCase()}`}>
                  <code>{x.name}</code>
                </Link>
              </td>
              <td>
                {x.values.slice(0, 5).join(", ")}
                {x.values.length > 5 ? " …" : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Page>
  );
}

export default function Reference({ loaderData: { pkg, tab, slug } }: Route.ComponentProps) {
  const body =
    tab === "functions" ? (
      slug ? (
        <FunctionPage pkg={pkg} slug={slug} />
      ) : (
        <FunctionsIndex pkg={pkg} />
      )
    ) : tab === "events" ? (
      <Events pkg={pkg} slug={slug} />
    ) : (
      <Enums pkg={pkg} slug={slug} />
    );
  return <Suspense fallback={null}>{body}</Suspense>;
}
