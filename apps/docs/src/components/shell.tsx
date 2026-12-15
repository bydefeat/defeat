import type { Folder } from "fumadocs-core/page-tree";
import type { TOCItemType } from "fumadocs-core/toc";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/spacious/page";
import { SiteLogo } from "@defeat/ui/components/site-intro";
import { ArrowLeft, ArrowRight, ChevronRight } from "defeat-icons-react";
import { createElement, Fragment, useSyncExternalStore, type ReactNode } from "react";
import { Link } from "react-router";
import { PageAside } from "~/components/aside";
import { Footer } from "~/components/footer";
import { Header, LanguageSwitch, PackageSelect, type Tab } from "~/components/header";
import { Sidebar } from "~/components/sidebar";
import { SITES } from "~/config/site";
import generated from "~/generated/nav.json";
import { packageOf } from "~/lib/catalog";
import { strings, type Lang } from "~/lib/i18n";
import { ICONS } from "~/lib/icons";
import { flatten, folderUrl, trail } from "~/lib/tree";

export const CONTAINER = "mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8";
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

export const GENERATED = ["functions", "events", "enums"] as const;
export type Generated = (typeof GENERATED)[number];
export const isGenerated = (tab?: string): tab is Generated => GENERATED.includes(tab as Generated);

type Nav = {
  nav: Record<Lang, Record<string, Partial<Record<Generated, string[]>>>>;
  counts: Record<Lang, Record<string, number>>;
};
const DATA = generated as Nav;
export const NAV = DATA.nav;
/** The chunk holding a function: the index of its module among the sidebar's module headings */
export function functionChunk(lang: Lang, pkg: string, slug: string) {
  const entries = NAV[lang][pkg]?.functions ?? [];
  let group = entries[0]?.startsWith("---") ? -1 : 0;
  for (const entry of entries) {
    if (entry.startsWith("---")) group++;
    else if (pageSlug(entry) === slug) return group;
  }
}
export const COUNTS = DATA.counts;
export const pageSlug = (name: string) => name.replace(/^\$/, "").toLowerCase();

const TAB_ICONS: Record<string, string> = { guide: "BookOpen", functions: "Code", events: "Zap", enums: "ListChecks" };
export const TAB_TITLES: Record<Lang, Record<string, string>> = {
  vi: { guide: "Hướng dẫn", functions: "Hàm", events: "Event", enums: "Enum" },
  en: { guide: "Guide", functions: "Functions", events: "Events", enums: "Enums" },
};
const tabIcon = (tab: string) => (ICONS[TAB_ICONS[tab]] ? createElement(ICONS[TAB_ICONS[tab]]) : undefined);
export const tabsOfPackage = (lang: Lang, pkg: string) => ["guide", ...GENERATED.filter((t) => NAV[lang][pkg]?.[t]?.length)];

/** The sidebar of a reference tab, as a page tree folder */
export function generatedFolder(lang: Lang, pkg: string, tab: Generated): Folder {
  const base = `/${pkg}/${tab}`;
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
                <Link prefetch="intent" to={b.url} className="text-fd-muted-foreground transition-colors hover:text-fd-foreground">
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
      prefetch="intent"
      to={item.url}
      className={`group flex flex-col gap-1 rounded-2xl border p-4 text-sm transition-colors hover:bg-fd-accent/40 @max-md:col-span-full ${next ? "col-start-2 items-end text-end" : ""}`}
    >
      <span className="inline-flex items-center gap-1.5 text-fd-muted-foreground">
        {!next && <Icon className="size-3.5" />}
        {next ? t.next : t.prev}
        {next && <Icon className="size-3.5" />}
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

export function DocShell({
  lang,
  pkg: slug,
  tab,
  folder,
  url,
  title,
  description,
  toc,
  actions,
  children,
}: {
  lang: Lang;
  pkg: string;
  tab: string;
  folder?: Folder;
  url: string;
  title: string;
  description?: string;
  toc: TOCItemType[];
  actions?: ReactNode;
  children: ReactNode;
}) {
  const mobile = useMobile();
  const pkg = packageOf(slug);
  const tabs: Tab[] = tabsOfPackage(lang, slug).map((t) => ({
    title: TAB_TITLES[lang][t],
    url: `/${slug}/${t}`,
    icon: tabIcon(t),
    active: t === tab,
  }));
  const sidebar = <Sidebar tab={folder} url={url} label={strings(lang).nav} />;

  if (mobile)
    return (
      <DocsLayout
        nav={{ title: <SiteLogo />, url: "/" }}
        links={SITES[lang].map((s) => ({ text: s.text, url: s.url, external: true }))}
        tree={{ name: pkg?.title ?? "", children: folder?.children ?? [] }}
      >
        <DocsPage toc={toc}>
          <DocsTitle>{title}</DocsTitle>
          <DocsDescription>{description}</DocsDescription>
          <div className="flex flex-row flex-wrap items-center gap-2 border-b pb-6">
            {actions}
            <PackageSelect pkg={pkg} lang={lang} />
            <LanguageSwitch lang={lang} />
          </div>
          <DocsBody>{children}</DocsBody>
        </DocsPage>
      </DocsLayout>
    );

  const folders = folder ? trail(folder.children, url).filter((f) => f.index?.url !== url || f !== folder) : [];
  const crumbs = folders.at(-1)?.index?.url === url ? folders.slice(0, -1) : folders;
  return (
    <div className="flex min-h-screen flex-col">
      <Header tabs={tabs} pkg={pkg} lang={lang} sidebar={sidebar} />
      <main className="relative min-h-[calc(100vh-var(--header-full))]">
        <div className={CONTAINER}>
          <div className="flex flex-col lg:grid lg:grid-cols-10 lg:gap-10">
            <aside className="hidden overflow-y-auto py-8 lg:sticky lg:top-(--header-full) lg:col-span-2 lg:-ms-4 lg:block lg:max-h-[calc(100vh-var(--header-full))] lg:ps-4 lg:pe-6.5">
              {sidebar}
            </aside>
            <div className="min-w-0 lg:col-span-6">
              <div className="relative border-b py-8">
                <Eyebrow tab={folder} folders={crumbs} title={title} />
                <h1 className="text-3xl font-bold tracking-tight text-pretty break-words sm:text-4xl">{title}</h1>
                {description && <p className="mt-4 text-lg text-pretty text-fd-muted-foreground">{description}</p>}
                {actions && <div className="mt-6 flex flex-row flex-wrap items-center gap-2">{actions}</div>}
              </div>
              <div className="mt-8 space-y-12 pb-24">
                <DocsBody className="max-w-none">{children}</DocsBody>
                <Surround tab={folder} url={url} lang={lang} />
              </div>
            </div>
            <PageAside toc={toc} label={strings(lang).onThisPage} />
          </div>
        </div>
      </main>
      <Footer lang={lang} />
    </div>
  );
}
