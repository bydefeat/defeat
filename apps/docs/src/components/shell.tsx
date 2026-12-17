import type { Folder } from "fumadocs-core/page-tree";
import type { TOCItemType } from "fumadocs-core/toc";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/spacious/page";
import { SiteLogo } from "@defeat/ui/components/site-intro";
import { ArrowLeft, ArrowRight, ChevronRight } from "defeat-icons-react";
import { createElement, Fragment, useSyncExternalStore, type ReactNode } from "react";
import { Link } from "react-router";
import { Text } from "~/components/arg-info";
import { PageAside } from "~/components/aside";
import { Footer } from "~/components/footer";
import { Header, PackageSelect, type Tab } from "~/components/header";
import { Sidebar } from "~/components/sidebar";
import { SITES } from "~/config/site";
import generated from "~/generated/nav.json";
import { packageOf } from "~/lib/catalog";
import { STRINGS } from "~/lib/strings";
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
  nav: Record<string, Partial<Record<Generated, string[]>>>;
  counts: Record<string, number>;
};
const DATA = generated as Nav;
export const NAV = DATA.nav;
export function functionChunk(pkg: string, slug: string) {
  const entries = NAV[pkg]?.functions ?? [];
  let group = entries[0]?.startsWith("---") ? -1 : 0;
  for (const entry of entries) {
    if (entry.startsWith("---")) group++;
    else if (pageSlug(entry) === slug) return group;
  }
}
export const COUNTS = DATA.counts;
export const pageSlug = (name: string) => name.replace(/^\$/, "").toLowerCase();

const TAB_ICONS: Record<string, string> = { guide: "BookOpen", functions: "Code", events: "Zap", enums: "ListChecks" };
export const TAB_TITLES: Record<string, string> = { guide: "Guide", functions: "Functions", events: "Events", enums: "Enums" };
const tabIcon = (tab: string) => (ICONS[TAB_ICONS[tab]] ? createElement(ICONS[TAB_ICONS[tab]]) : undefined);
export const tabsOfPackage = (pkg: string) => ["guide", ...GENERATED.filter((t) => NAV[pkg]?.[t]?.length)];

export function generatedFolder(pkg: string, tab: Generated): Folder {
  const base = `/${pkg}/${tab}`;
  const children: Folder["children"] = [];
  let group: Folder | undefined;
  for (const entry of NAV[pkg]?.[tab] ?? []) {
    if (entry.startsWith("---")) {
      group = { type: "folder", name: entry.slice(3), defaultOpen: false, children: [] };
      children.push(group);
    } else (group?.children ?? children).push({ type: "page", name: entry, url: `${base}/${pageSlug(entry)}` });
  }
  return {
    type: "folder",
    name: TAB_TITLES[tab],
    root: true,
    icon: tabIcon(tab),
    index: { type: "page", name: "Overview", url: base },
    children,
  };
}

const spaced = (title: string) =>
  title.endsWith("[]") ? (
    <>
      {title.slice(0, -1)}
      <span className="ms-[0.12em]">]</span>
    </>
  ) : (
    title
  );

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
          {spaced(title)}
        </li>
      </ol>
    </nav>
  );
}

function SurroundItem({ item, next }: { item: { url: string; name: ReactNode }; next?: boolean }) {
  const Icon = next ? ArrowRight : ArrowLeft;
  const t = STRINGS;
  return (
    <Link
      prefetch="intent"
      to={item.url}
      className={`group flex flex-col gap-1 rounded-2xl border p-4 text-sm transition-colors hover:bg-fd-accent/40 @max-md:col-span-full ${next ? "col-start-2 items-end text-end" : ""}`}
    >
      <span className="inline-flex items-center gap-1.5 text-fd-muted-foreground">
        {!next && <Icon className="size-3.5 text-zinc-500" />}
        {next ? t.next : t.prev}
        {next && <Icon className="size-3.5 text-zinc-500" />}
      </span>
      <span className="font-medium">{item.name}</span>
    </Link>
  );
}

function Surround({ tab, url }: { tab?: Folder; url: string }) {
  if (!tab) return null;
  const list = flatten([tab]);
  const i = list.findIndex((p) => p.url === url);
  const prev = i > 0 ? list[i - 1] : undefined;
  const next = i >= 0 ? list[i + 1] : undefined;
  if (!prev && !next) return null;
  return (
    <nav aria-label={`${STRINGS.prev} / ${STRINGS.next}`} className="@container mt-8 grid grid-cols-2 gap-3">
      {prev && <SurroundItem item={prev} />}
      {next && <SurroundItem item={next} next />}
    </nav>
  );
}

export function DocShell({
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
  const tabs: Tab[] = tabsOfPackage(slug).map((t) => ({
    title: TAB_TITLES[t],
    url: `/${slug}/${t}`,
    icon: tabIcon(t),
    active: t === tab,
  }));
  const sidebar = <Sidebar tab={folder} url={url} label={STRINGS.nav} />;

  if (mobile)
    return (
      <DocsLayout
        nav={{ title: <SiteLogo />, url: "/" }}
        links={SITES.map((s) => ({ text: s.text, url: s.url, external: true }))}
        tree={{
          name: pkg?.title ?? "",
          children: tabsOfPackage(slug).map((t): Folder => {
            if (t === tab && folder) return folder.$id ? folder : { ...folder, $id: `${slug}/${t}` };
            if (isGenerated(t)) return { ...generatedFolder(slug, t), $id: `${slug}/${t}` };
            return {
              $id: `${slug}/${t}`,
              type: "folder",
              name: TAB_TITLES[t],
              root: true,
              icon: tabIcon(t),
              index: { type: "page", name: TAB_TITLES[t], url: `/${slug}/${t}` },
              children: [],
            };
          }),
        }}
      >
        <DocsPage toc={toc}>
          <DocsTitle>{spaced(title)}</DocsTitle>
          <DocsDescription>
            <Text>{description}</Text>
          </DocsDescription>
          <div className="flex flex-row flex-wrap items-center gap-2 border-b pb-6">
            {actions}
            <PackageSelect pkg={pkg} />
          </div>
          <DocsBody>{children}</DocsBody>
        </DocsPage>
      </DocsLayout>
    );

  const folders = folder ? trail(folder.children, url).filter((f) => f.index?.url !== url || f !== folder) : [];
  const crumbs = folders.at(-1)?.index?.url === url ? folders.slice(0, -1) : folders;
  return (
    <div className="flex min-h-screen flex-col">
      <Header tabs={tabs} pkg={pkg} sidebar={sidebar} />
      <main className="relative min-h-[calc(100vh-var(--header-full))]">
        <div className={CONTAINER}>
          <div className="flex flex-col lg:grid lg:grid-cols-10 lg:gap-10">
            <aside className="hidden overflow-y-auto py-8 lg:sticky lg:top-(--header-full) lg:col-span-2 lg:-ms-4 lg:block lg:max-h-[calc(100vh-var(--header-full))] lg:ps-4 lg:pe-6.5">
              {sidebar}
            </aside>
            <div className="min-w-0 lg:col-span-6">
              <div className="relative border-b py-8">
                <Eyebrow tab={folder} folders={crumbs} title={title} />
                <h1 className="text-3xl font-bold tracking-tight text-pretty break-words sm:text-4xl">{spaced(title)}</h1>
                {description && (
                  <p className="mt-4 text-lg text-pretty text-fd-muted-foreground [&_code]:rounded [&_code]:bg-fd-muted [&_code]:px-1 [&_code]:text-[0.9em] [&_code]:text-fd-foreground">
                    <Text>{description}</Text>
                  </p>
                )}
                {actions && <div className="mt-6 flex flex-row flex-wrap items-center gap-2">{actions}</div>}
              </div>
              <div className="mt-8 space-y-12 pb-24">
                <DocsBody className="max-w-none">{children}</DocsBody>
                <Surround tab={folder} url={url} />
              </div>
            </div>
            <PageAside toc={toc} label={STRINGS.onThisPage} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
