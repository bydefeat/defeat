import type { Folder, Root } from "fumadocs-core/page-tree";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import { DocsBody, DocsDescription, DocsPage, DocsTitle, MarkdownCopyButton, ViewOptionsPopover } from "fumadocs-ui/layouts/spacious/page";
import { SiteLogo } from "@defeat/ui/components/site-intro";
import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { HeroFibers } from "@defeat/ui/components/hero-fibers";
import { Kbd } from "@defeat/ui/components/kbd";
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Magnifier } from "defeat-icons-react";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { createElement, Fragment, use, useSyncExternalStore, type ReactNode } from "react";
import { Link, redirect } from "react-router";
import { PageAside } from "~/components/aside";
import { Footer } from "~/components/footer";
import { Header, InfraIcon, LanguageSwitch, PackageSelect, type Tab } from "~/components/header";
import { LangContext, useMDXComponents } from "~/components/mdx";
import { Sidebar } from "~/components/sidebar";
import { site, SITES } from "~/config/site";
import nav from "~/generated/nav.json";
import { catalog, packageOf, type Package } from "~/lib/catalog";
import { LANGS, localize, strings, switchLang, type Lang } from "~/lib/i18n";
import { ICONS } from "~/lib/icons";
import { docs, source } from "~/lib/source";
import { contains, flatten, folderUrl, trail } from "~/lib/tree";
import type { Route } from "./+types/docs";

const CONTAINER = "mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8";
const MOBILE = "(max-width: 1023px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(MOBILE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useMobile = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE).matches,
    () => false,
  );

const HOME_CONTAINER = "mx-auto w-full max-w-350 px-4 md:px-6";

/** Tabs whose pages are generated: their sidebar comes from ~/generated/nav.json, not the loader */
const GENERATED = ["functions", "events", "enums"] as const;
type Generated = (typeof GENERATED)[number];
const isGenerated = (tab?: string): tab is Generated => GENERATED.includes(tab as Generated);
type Nav = Record<Lang, Record<string, Partial<Record<Generated, string[]>>>>;
const NAV = nav as Nav;
const pageSlug = (name: string) => name.replace(/^\$/, "").toLowerCase();

const TAB_ICONS: Record<string, string> = { guide: "BookOpen", functions: "Code", events: "Zap", enums: "ListChecks" };
const TAB_TITLES: Record<Lang, Record<string, string>> = {
  vi: { guide: "Hướng dẫn", functions: "Hàm", events: "Event", enums: "Enum" },
  en: { guide: "Guide", functions: "Functions", events: "Events", enums: "Enums" },
};
const tabIcon = (tab: string) => (ICONS[TAB_ICONS[tab]] ? createElement(ICONS[TAB_ICONS[tab]]) : undefined);
const tabsOfPackage = (lang: Lang, pkg: string) => ["guide", ...GENERATED.filter((t) => NAV[lang][pkg]?.[t]?.length)];

/** The sidebar of a generated tab, as a page tree folder */
function generatedFolder(lang: Lang, pkg: string, tab: Generated): Folder {
  const base = localize(`/${pkg}/${tab}`, lang);
  const children: Folder["children"] = [];
  // a module heading ("---Title") opens a collapsible group of the pages after it
  let group: Folder | undefined;
  for (const entry of NAV[lang][pkg]?.[tab] ?? []) {
    if (entry.startsWith("---")) {
      group = { type: "folder", name: entry.slice(3), defaultOpen: false, children: [] };
      children.push(group);
    } else (group?.children ?? children).push({ type: "page", name: entry, url: `${base}/${pageSlug(entry)}` });
  }
  return {
    type: "folder",
    name: TAB_TITLES[lang][tab],
    root: true,
    icon: tabIcon(tab),
    index: { type: "page", name: lang === "vi" ? "Tổng quan" : "Overview", url: base },
    children,
  };
}

function langOfParams(all: string[]): [Lang, string[]] {
  return all[0] === "en" ? ["en", all.slice(1)] : ["vi", all];
}

export async function loader({ params }: Route.LoaderArgs) {
  const [lang, slugs] = langOfParams((params["*"] ?? "").split("/").filter(Boolean));
  const pages = source.getPages(lang);
  const counts = Object.fromEntries(catalog.map((p) => [p.slug, pages.filter((page) => page.slugs[0] === p.slug).length]));
  if (slugs.length === 0) return { home: true as const, lang, counts, total: pages.length };
  if (slugs.length === 1 && packageOf(slugs[0])) throw redirect(localize(`/${slugs[0]}/guide`, lang));

  const page = source.getPage(slugs, lang);
  if (!page) throw new Response("Not found", { status: 404 });
  const [pkg, tab] = slugs;

  // a guide's sidebar is small enough to send with each page; generated tabs use the shared nav
  let tree: Awaited<ReturnType<typeof source.serializePageTree>> | undefined;
  if (!isGenerated(tab)) {
    const pkgFolder = source
      .getPageTree(lang)
      .children.find((n): n is Folder => n.type === "folder" && !!folderUrl(n)?.startsWith(localize(`/${pkg}/`, lang)));
    const tabFolder = pkgFolder?.children.find((n): n is Folder => n.type === "folder" && contains(n, page.url));
    if (tabFolder) tree = await source.serializePageTree({ name: "", children: [tabFolder] });
  }

  return {
    home: false as const,
    lang,
    counts,
    tree,
    path: page.path,
    url: page.url,
    pkg,
    tab,
    title: page.data.title,
    description: page.data.description,
    markdownUrl: isGenerated(tab) ? undefined : `/llms.mdx${page.url}.md`,
  };
}

export function meta({ loaderData, location }: Route.MetaArgs) {
  const alternates = LANGS.map((l) => ({
    tagName: "link",
    rel: "alternate",
    hrefLang: l,
    href: `${site.url}${switchLang(location.pathname, l)}`,
  }));
  if (!loaderData || loaderData.home) {
    const t = strings(loaderData?.lang ?? "vi");
    return [{ title: `${site.name}: ${t.title}` }, { name: "description", content: t.description }, ...alternates];
  }
  const pkg = packageOf(loaderData.pkg);
  return [
    { title: `${loaderData.title} · ${pkg?.title ?? ""} | ${site.name}` },
    { name: "description", content: loaderData.description },
    ...alternates,
  ];
}

function Eyebrow({ tab, folders, title }: { tab?: Folder; folders: Folder[]; title: string }) {
  if (!tab) return null;
  if (folders.length === 0) return <p className="mb-2.5 text-sm font-semibold text-brand">{tab.name}</p>;
  const items = [{ name: tab.name, url: folderUrl(tab) }, ...folders.map((f) => ({ name: f.name, url: f.index?.url }))];
  return (
    <nav aria-label="Breadcrumb" className="mb-2.5">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
        {items.map((b, i) => (
          <Fragment key={i}>
            <li>
              {b.url ? (
                <Link to={b.url} className="text-fd-muted-foreground transition-colors hover:text-fd-foreground">
                  {b.name}
                </Link>
              ) : (
                <span className="text-fd-muted-foreground">{b.name}</span>
              )}
            </li>
            <ChevronRight aria-hidden className="size-4 text-fd-muted-foreground" />
          </Fragment>
        ))}
        <li aria-current="page" className="font-semibold text-brand">
          {title}
        </li>
      </ol>
    </nav>
  );
}

function SurroundItem({ item, next, lang }: { item: { url: string; name: ReactNode }; next?: boolean; lang: Lang }) {
  const Icon = next ? ArrowRight : ArrowLeft;
  const t = strings(lang);
  return (
    <Link
      to={item.url}
      className={`group flex flex-col gap-1 rounded-2xl border p-4 text-sm transition-colors hover:bg-fd-accent/40 @max-md:col-span-full ${next ? "col-start-2 items-end text-end" : ""}`}
    >
      <span className="inline-flex items-center gap-1.5 text-fd-muted-foreground">
        {!next && <Icon className="size-3.5 transition-transform group-hover:-translate-x-0.5" />}
        {next ? t.next : t.prev}
        {next && <Icon className="size-3.5 transition-transform group-hover:translate-x-0.5" />}
      </span>
      <span className="font-medium">{item.name}</span>
    </Link>
  );
}

function Surround({ tab, url, lang }: { tab?: Folder; url: string; lang: Lang }) {
  if (!tab) return null;
  const list = flatten([tab]);
  const i = list.findIndex((p) => p.url === url);
  const prev = i > 0 ? list[i - 1] : undefined;
  const next = i >= 0 ? list[i + 1] : undefined;
  if (!prev && !next) return null;
  return (
    <nav aria-label={`${strings(lang).prev} / ${strings(lang).next}`} className="@container mt-8 grid grid-cols-2 gap-3">
      {prev && <SurroundItem item={prev} lang={lang} />}
      {next && <SurroundItem item={next} next lang={lang} />}
    </nav>
  );
}

function PageActions({ markdownUrl }: { markdownUrl?: string }) {
  if (!markdownUrl) return null;
  return (
    <>
      <MarkdownCopyButton markdownUrl={markdownUrl} />
      <ViewOptionsPopover markdownUrl={markdownUrl} />
    </>
  );
}

function Article({ path, url, markdownUrl, tab, lang }: { path: string; url: string; markdownUrl?: string; tab?: Folder; lang: Lang }) {
  const page = docs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);
  const { toc } = use(page.load());
  const Mdx = page.body;
  const folders = tab ? trail(tab.children, url).filter((f) => f.index?.url !== url || f !== tab) : [];
  const crumbs = folders.at(-1)?.index?.url === url ? folders.slice(0, -1) : folders;
  return (
    <>
      <div className="min-w-0 lg:col-span-6">
        <div className="relative border-b py-8">
          <Eyebrow tab={tab} folders={crumbs} title={page.title} />
          <h1 className="text-3xl font-bold tracking-tight text-pretty break-words sm:text-4xl">{page.title}</h1>
          {page.description && <p className="mt-4 text-lg text-pretty text-fd-muted-foreground">{page.description}</p>}
          {markdownUrl && (
            <div className="mt-6 flex flex-row flex-wrap items-center gap-2">
              <PageActions markdownUrl={markdownUrl} />
            </div>
          )}
        </div>
        <div className="mt-8 space-y-12 pb-24">
          <DocsBody className="max-w-none">
            <LangContext value={lang}>
              <Mdx components={useMDXComponents()} />
            </LangContext>
          </DocsBody>
          <Surround tab={tab} url={url} lang={lang} />
        </div>
      </div>
      <PageAside toc={toc} label={strings(lang).onThisPage} />
    </>
  );
}

function MobileArticle({ path, markdownUrl, lang, controls }: { path: string; markdownUrl?: string; lang: Lang; controls: ReactNode }) {
  const page = docs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);
  const { toc } = use(page.load());
  const Mdx = page.body;
  return (
    <DocsPage toc={toc}>
      <DocsTitle>{page.title}</DocsTitle>
      <DocsDescription>{page.description}</DocsDescription>
      <div className="flex flex-row flex-wrap items-center gap-2 border-b pb-6">
        <PageActions markdownUrl={markdownUrl} />
        {controls}
      </div>
      <DocsBody>
        <LangContext value={lang}>
          <Mdx components={useMDXComponents()} />
        </LangContext>
      </DocsBody>
    </DocsPage>
  );
}

function Hero({ lang, total }: { lang: Lang; total: number }) {
  const { setOpenSearch } = useSearchContext();
  const t = strings(lang);
  return (
    <section className="relative isolate overflow-hidden border-b">
      <HeroFibers />
      <div className={`${HOME_CONTAINER} flex flex-col items-center gap-7 pt-20 pb-16 text-center md:pt-28 md:pb-20`}>
        <Badge variant="outline" className="h-7 gap-1.5 rounded-full bg-fd-background/80 px-3 text-fd-muted-foreground backdrop-blur">
          <BookOpen />
          {t.heroBadge(total)}
        </Badge>
        <h1 className="max-w-4xl text-4xl font-semibold tracking-tighter md:text-6xl lg:text-7xl">
          {t.heroTitle[0]}
          <br />
          {t.heroTitle[1]}
        </h1>
        <p className="max-w-2xl text-base text-balance text-fd-muted-foreground md:text-lg">{t.heroText}</p>
        <Button
          variant="outline"
          onClick={() => setOpenSearch(true)}
          className="h-14 w-full max-w-xl justify-start gap-3 rounded-2xl bg-fd-background/80 px-5 text-base text-fd-muted-foreground shadow-xl shadow-black/5 backdrop-blur hover:bg-fd-accent"
        >
          <Magnifier className="size-5" />
          <span className="flex-1 truncate text-left">{t.searchHint}</span>
          <Kbd className="max-sm:hidden">⌘ K</Kbd>
        </Button>
        <nav aria-label={t.packages} className="flex flex-wrap items-center justify-center gap-2 text-sm text-fd-muted-foreground">
          <span className="me-1 max-sm:hidden">{t.goTo}</span>
          {catalog.map((p) => (
            <Button
              key={p.slug}
              asChild
              variant="outline"
              size="sm"
              className="h-8 gap-2 rounded-full bg-fd-background/80 ps-2 pe-3 backdrop-blur"
            >
              <Link to={localize(`/${p.slug}/guide`, lang)}>
                <InfraIcon src={p.icon} className="size-4" />
                {p.title}
              </Link>
            </Button>
          ))}
        </nav>
      </div>
    </section>
  );
}

const OUTLINE = [
  "0.5px 0 0",
  "-0.5px 0 0",
  "0 0.5px 0",
  "0 -0.5px 0",
  "0.35px 0.35px 0",
  "-0.35px 0.35px 0",
  "0.35px -0.35px 0",
  "-0.35px -0.35px 0",
]
  .map((o) => `${o} color-mix(in oklab, var(--color-fd-foreground) 65%, transparent)`)
  .join(", ");

function InfraCover({ stack, accent, glow }: { stack: { label: string; icon?: string }[]; accent?: string; glow?: string }) {
  const list = stack;
  const step = list.length > 1 ? 44 / (list.length - 1) : 0;
  return (
    <figure className="@container relative m-0 aspect-video w-full overflow-hidden rounded-xl bg-fd-background shadow-[0_0_0_1px_var(--color-fd-border)]">
      {accent && (
        <div aria-hidden className="absolute top-1/2 left-[27%] size-[24cqw] -translate-1/2 select-none">
          <img src={accent} alt="" className="absolute inset-0 size-full scale-110 object-contain opacity-70 blur-[3cqw]" />
          <img
            src={accent}
            alt=""
            className="relative size-full object-contain"
            style={glow ? { filter: `drop-shadow(0 0 1.2cqw ${glow})` } : undefined}
          />
        </div>
      )}
      <div aria-hidden className="absolute inset-0 text-[4.57cqw] select-none [mask-image:linear-gradient(to_right,black_80%,transparent)]">
        {list.map((item, n) => {
          const front = n === list.length - 1;
          return (
            <div
              key={item.label}
              className="absolute top-[17%] flex min-h-full flex-col gap-[0.625em] rounded-t-[0.625em] border border-fd-border bg-fd-background px-[0.75em] pt-[0.25em]"
              style={{ left: `${53.5625 - (list.length - 1 - n) * step}%`, width: "55%" }}
            >
              <div className="flex h-[1em] items-center">
                <div className="mt-[0.25em] flex gap-[0.25em]">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="size-[0.4375em] rounded-full bg-fd-border" />
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-[0.5em]">
                <div className="flex items-center gap-[0.35em] text-[1.25em] font-bold tracking-[-0.01em] whitespace-nowrap">
                  <InfraIcon src={item.icon} className="size-[0.9em]" />
                  <span className="text-fd-background" style={{ textShadow: OUTLINE }}>
                    {item.label}
                  </span>
                </div>
                <div className="h-[1.3125em] w-3/4 shrink-0 rounded-[3px] bg-fd-foreground/[0.06]" />
                <div className="mt-px h-[3.625em] shrink-0 rounded-[3px] bg-linear-to-b from-fd-foreground/[0.06] to-transparent" />
              </div>
              {!front && (
                <span className="pointer-events-none absolute -inset-px rounded-t-[inherit] bg-linear-to-r from-transparent from-[13%] to-[color-mix(in_oklab,var(--color-fd-background)_60%,transparent)] to-40%" />
              )}
            </div>
          );
        })}
      </div>
    </figure>
  );
}

function PackageCard({ pkg, lang, count }: { pkg: Package; lang: Lang; count: number }) {
  const t = strings(lang);
  const tabs = tabsOfPackage(lang, pkg.slug);
  const functions = NAV[lang][pkg.slug]?.functions?.filter((e) => !e.startsWith("---")).length ?? 0;
  return (
    <li className="group relative flex flex-col rounded-2xl bg-fd-muted/60 p-1.5 dark:bg-fd-foreground/[0.035]">
      <InfraCover stack={[{ label: pkg.title, icon: pkg.icon }]} accent={pkg.icon} />
      <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
        <Link
          to={localize(`/${pkg.slug}/guide`, lang)}
          className="text-lg leading-snug font-medium tracking-tight after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-fd-ring"
        >
          {pkg.title}
        </Link>
        <p className="mt-1 text-xs text-fd-muted-foreground tabular-nums">
          {[pkg.tagline[lang], functions ? t.functions(functions) : undefined, t.pages(count)].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-fd-muted-foreground">{pkg.description[lang]}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="relative z-10 flex flex-wrap gap-1.5">
            {tabs.map((tab) => (
              <Link
                key={tab}
                to={localize(`/${pkg.slug}/${tab}`, lang)}
                className="inline-flex h-6 items-center rounded-full bg-fd-background px-2.5 text-xs font-medium text-fd-muted-foreground shadow-[0_0_0_1px_var(--color-fd-border)] transition-colors hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
              >
                {TAB_TITLES[lang][tab]}
              </Link>
            ))}
          </div>
          <ArrowRight className="size-4 text-fd-muted-foreground transition-colors group-hover:text-fd-foreground" />
        </div>
      </div>
    </li>
  );
}

function Catalog({ lang, counts }: { lang: Lang; counts: Record<string, number> }) {
  const t = strings(lang);
  return (
    <section id="packages" className="scroll-mt-24 py-16 md:py-24">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium tracking-wider text-fd-muted-foreground uppercase">{t.catalogEyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{t.catalogTitle}</h2>
        <p className="mt-2 text-pretty text-fd-muted-foreground">{t.catalogText}</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {catalog.map((p) => (
          <PackageCard key={p.slug} pkg={p} lang={lang} count={counts[p.slug] ?? 0} />
        ))}
      </ul>
    </section>
  );
}

export default function Page({ loaderData }: Route.ComponentProps) {
  const data = useFumadocsLoader(loaderData);
  const lang = data.lang;
  const mobile = useMobile();

  if (data.home)
    return (
      <div className="flex min-h-screen flex-col">
        <Header tabs={[]} lang={lang} />
        <Hero lang={lang} total={data.total} />
        <main className="relative">
          <div className={HOME_CONTAINER}>
            <Catalog lang={lang} counts={data.counts} />
          </div>
        </main>
        <Footer lang={lang} pages={data.counts} />
      </div>
    );

  const pkg = packageOf(data.pkg);
  const tabFolder = isGenerated(data.tab)
    ? generatedFolder(lang, data.pkg, data.tab)
    : (data.tree as Root | undefined)?.children.find((n): n is Folder => n.type === "folder");
  const tabs: Tab[] = tabsOfPackage(lang, data.pkg).map((tab) => ({
    title: TAB_TITLES[lang][tab],
    url: localize(`/${data.pkg}/${tab}`, lang),
    icon: tabIcon(tab),
    active: tab === data.tab,
  }));
  const sidebar = <Sidebar tab={tabFolder} url={data.url} label={strings(lang).nav} />;

  if (mobile)
    return (
      <DocsLayout
        nav={{ title: <SiteLogo />, url: localize("/", lang) }}
        links={SITES[lang].map((s) => ({ text: s.text, url: s.url, external: true }))}
        tree={{ name: pkg?.title ?? "", children: tabFolder?.children ?? [] }}
      >
        <MobileArticle
          key={data.path}
          path={data.path}
          markdownUrl={data.markdownUrl}
          lang={lang}
          controls={
            <>
              <PackageSelect pkg={pkg} lang={lang} />
              <LanguageSwitch lang={lang} />
            </>
          }
        />
      </DocsLayout>
    );

  return (
    <div className="flex min-h-screen flex-col">
      <Header tabs={tabs} pkg={pkg} lang={lang} sidebar={sidebar} />
      <main className="relative min-h-[calc(100vh-var(--header-full))]">
        <div className={CONTAINER}>
          <div className="flex flex-col lg:grid lg:grid-cols-10 lg:gap-10">
            <aside className="hidden overflow-y-auto py-8 lg:sticky lg:top-(--header-full) lg:col-span-2 lg:-ms-4 lg:block lg:max-h-[calc(100vh-var(--header-full))] lg:ps-4 lg:pe-6.5">
              {sidebar}
            </aside>
            <Article key={data.path} path={data.path} url={data.url} markdownUrl={data.markdownUrl} tab={tabFolder} lang={lang} />
          </div>
        </div>
      </main>
      <Footer lang={lang} pages={data.counts} />
    </div>
  );
}
