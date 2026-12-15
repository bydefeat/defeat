import type { TOCItemType } from "fumadocs-core/toc";
import { Callout } from "fumadocs-ui/components/callout";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock.core";
import { Heading } from "fumadocs-ui/components/heading";
import { Fragment, Suspense, use, type ReactNode } from "react";
import { data, Link } from "react-router";
import { DocShell, generatedFolder, isGenerated, functionChunk, NAV, pageSlug, TAB_TITLES, type Generated } from "~/components/shell";
import { site } from "~/config/site";
import { packageOf } from "~/lib/catalog";
import { storedLang, useLang, type Lang } from "~/lib/i18n";
import { dsHighlighter } from "~/lib/highlighter";
import { chunk, T, type Enum, type Event, type Fn, type FnGroup } from "~/lib/reference";
import type { Route } from "./+types/reference";

const tabOf = (pathname: string) => pathname.split("/")[2] as Generated;
const nameOf = (pkg: string, tab: Generated, slug?: string) =>
  slug ? NAV.vi[pkg]?.[tab]?.find((n) => !n.startsWith("---") && pageSlug(n) === slug) : undefined;

const chunkOf = (lang: Lang, pkg: string, tab: Generated, slug?: string) =>
  tab === "functions" ? `${lang}/${pkg}/functions/${slug ? functionChunk(lang, pkg, slug) : "index"}` : `${lang}/${pkg}/${tab}`;

export async function clientLoader({ params, request }: Route.ClientLoaderArgs) {
  const tab = tabOf(new URL(request.url).pathname);
  const pkg = params.pkg;
  const known = isGenerated(tab) && NAV.vi[pkg]?.[tab]?.length;
  if (!known || (params.name && !nameOf(pkg, tab, params.name))) throw data(null, { status: 404 });
  await chunk(chunkOf(storedLang(), pkg, tab, params.name));
  return { pkg, tab, slug: params.name };
}

export function HydrateFallback() {
  return null;
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [];
  const title = nameOf(loaderData.pkg, loaderData.tab, loaderData.slug) ?? TAB_TITLES.en[loaderData.tab];
  return [{ title: `${title} · ${packageOf(loaderData.pkg)?.title ?? ""} | ${site.name}` }];
}

function Text({ children }: { children?: string }) {
  if (!children) return null;
  return children
    .split(/(`[^`]+`)/)
    .map((part, i) => (i % 2 ? <code key={i}>{part.slice(1, -1)}</code> : <Fragment key={i}>{part}</Fragment>));
}

const THEMES = { themes: { light: "github-light", dark: "github-dark" } };

function Code({ children }: { children: string }) {
  return <DynamicCodeBlock highlighter={dsHighlighter} lang="defeatscript" code={children} options={THEMES} />;
}

const toc = (items: [id: string, title: ReactNode][]): TOCItemType[] => items.map(([id, title]) => ({ url: `#${id}`, title, depth: 2 }));

function Page({
  lang,
  pkg,
  tab,
  slug,
  ...props
}: { lang: Lang; pkg: string; tab: Generated; slug?: string } & Omit<
  React.ComponentProps<typeof DocShell>,
  "lang" | "pkg" | "tab" | "folder" | "url"
>) {
  const base = `/${pkg}/${tab}`;
  return (
    <DocShell lang={lang} pkg={pkg} tab={tab} folder={generatedFolder(lang, pkg, tab)} url={slug ? `${base}/${slug}` : base} {...props} />
  );
}

function FunctionPage({ lang, pkg, slug }: { lang: Lang; pkg: string; slug: string }) {
  const t = T[lang];
  const fn = use(chunk<Record<string, Fn>>(chunkOf(lang, pkg, "functions", slug)))?.[slug];
  if (!fn) return null;
  const npm = packageOf(pkg)?.npm;
  return (
    <Page
      lang={lang}
      pkg={pkg}
      tab="functions"
      slug={slug}
      title={fn.name}
      description={fn.summary || `${t.function} ${fn.name}.`}
      toc={toc([
        ["usage", t.usage],
        ["args", t.args],
        ...(fn.returns ? [["returns", t.returns] as [string, string]] : []),
        ...(fn.example ? [["example", t.example] as [string, string]] : []),
      ])}
    >
      <p>
        {fn.module && (
          <>
            <strong>{t.module}:</strong>{" "}
            <Link prefetch="intent" to={`/${pkg}/functions#${fn.module}`}>
              {fn.moduleTitle}
            </Link>
            {" · "}
          </>
        )}
        <strong>{t.package}:</strong>{" "}
        <a href={`https://www.npmjs.com/package/${npm}`} target="_blank" rel="noopener">
          <code>{npm}</code>
        </a>
        {" · "}
        <a href={fn.source} target="_blank" rel="noopener">
          {t.source}
        </a>
      </p>
      {fn.description && (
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
      <Code>{fn.usage}</Code>
      {fn.optionalBrackets && (
        <p>
          <Text>{t.optionalBrackets}</Text>
        </p>
      )}
      <Heading as="h2" id="args">
        {t.args}
      </Heading>
      {fn.args.length === 0 ? (
        <p>{t.noArgs}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t.name}</th>
              <th>{t.description}</th>
              <th>{t.type}</th>
              <th>{t.required}</th>
              <th>{t.rest}</th>
            </tr>
          </thead>
          <tbody>
            {fn.args.map((a, i) => (
              <tr key={i}>
                <td>
                  <code>{a.name}</code>
                </td>
                <td>
                  <Text>{a.description}</Text>
                  {a.values && (
                    <>
                      {" "}
                      {t.oneOf}:{" "}
                      {a.values.slice(0, 12).map((v, j) => (
                        <Fragment key={v}>
                          {j > 0 && ", "}
                          <code>{v}</code>
                        </Fragment>
                      ))}
                      {a.values.length > 12 ? ", …" : "."}
                    </>
                  )}
                </td>
                <td>
                  {a.enum ? (
                    <Link prefetch="intent" to={`/${pkg}/enums/${a.enum.toLowerCase()}`}>
                      {a.enum}
                    </Link>
                  ) : (
                    (t.kinds[a.kind] ?? a.kind)
                  )}
                </td>
                <td>{a.optional ? t.no : t.yes}</td>
                <td>{a.rest ? t.yes : t.no}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {fn.returns && (
        <>
          <Heading as="h2" id="returns">
            {t.returns}
          </Heading>
          <p>
            <Text>{fn.returns}</Text>
          </p>
        </>
      )}
      {fn.example && (
        <>
          <Heading as="h2" id="example">
            {t.example}
          </Heading>
          <Code>{fn.example}</Code>
        </>
      )}
    </Page>
  );
}

function FunctionsIndex({ lang, pkg }: { lang: Lang; pkg: string }) {
  const t = T[lang];
  const groups = use(chunk<FnGroup[]>(chunkOf(lang, pkg, "functions"))) ?? [];
  const total = groups.reduce((n, g) => n + g.fns.length, 0);
  return (
    <Page
      lang={lang}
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

function Events({ lang, pkg, slug }: { lang: Lang; pkg: string; slug?: string }) {
  const t = T[lang];
  const events = use(chunk<Event[]>(chunkOf(lang, pkg, "events"))) ?? [];
  const e = slug ? events.find((x) => x.name.toLowerCase() === slug) : undefined;
  if (e)
    return (
      <Page
        lang={lang}
        pkg={pkg}
        tab="events"
        slug={slug}
        title={e.name}
        description={e.summary || `${t.event} ${e.name}.`}
        toc={toc([["usage", t.usage]])}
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
              <td>{e.dispatch ? <code>{e.dispatch}</code> : t.byDefeat}</td>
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
      </Page>
    );
  return (
    <Page
      lang={lang}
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

function Enums({ lang, pkg, slug }: { lang: Lang; pkg: string; slug?: string }) {
  const t = T[lang];
  const enums = use(chunk<Enum[]>(chunkOf(lang, pkg, "enums"))) ?? [];
  const e = slug ? enums.find((x) => x.name.toLowerCase() === slug) : undefined;
  if (e)
    return (
      <Page
        lang={lang}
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
    <Page lang={lang} pkg={pkg} tab="enums" title={t.enums} description={`${enums.length} enum ${packageOf(pkg)?.title}.`} toc={[]}>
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
  const lang = useLang();
  const body =
    tab === "functions" ? (
      slug ? (
        <FunctionPage lang={lang} pkg={pkg} slug={slug} />
      ) : (
        <FunctionsIndex lang={lang} pkg={pkg} />
      )
    ) : tab === "events" ? (
      <Events lang={lang} pkg={pkg} slug={slug} />
    ) : (
      <Enums lang={lang} pkg={pkg} slug={slug} />
    );
  return <Suspense fallback={null}>{body}</Suspense>;
}
