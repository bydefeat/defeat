import type { Folder, Root } from "fumadocs-core/page-tree";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import { DocsBody, DocsDescription, DocsPage, DocsTitle, MarkdownCopyButton, ViewOptionsPopover } from "fumadocs-ui/layouts/spacious/page";
import { SiteLogo } from "@defeat/ui/components/site-intro";
import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { HeroFibers } from "@defeat/ui/components/hero-fibers";
import { Kbd } from "@defeat/ui/components/kbd";
import { ArrowLeft, ArrowRight, ChevronRight, Magnifier, Server, TriangleWarning } from "defeat-icons-react";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Fragment, use, useSyncExternalStore, type ReactNode } from "react";
import { Link, redirect } from "react-router";
import { PageAside } from "~/components/aside";
import { Footer } from "~/components/footer";
import { SiteHeader } from "@defeat/ui/components/site-header";
import { Header, InfraIcon, VersionSelect, type Tab } from "~/components/header";
import { useMDXComponents } from "~/components/mdx";
import { Sidebar } from "~/components/sidebar";
import { site, urls } from "~/config/site";
import { catalog, latest } from "~/lib/catalog";
import { docs, source } from "~/lib/source";
import { contains, flatten, folderUrl, tabsOf, trail } from "~/lib/tree";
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

function entriesOf(tree: Root) {
  const out: Record<string, string> = {};
  for (const infra of tree.children) {
    if (infra.type !== "folder") continue;
    for (const v of infra.children) {
      const url = v.type === "folder" ? folderUrl(v) : undefined;
      if (url) out[url.split("/").slice(1, 3).join("/")] = url;
    }
  }
  return out;
}

export async function loader({ params }: Route.LoaderArgs) {
  const slugs = (params["*"] ?? "").split("/").filter(Boolean);
  const tree = source.getPageTree();
  const entries = entriesOf(tree);
  const pageTree = await source.serializePageTree(tree);
  if (slugs.length === 0) return { home: true as const, entries, pageTree, pages: source.getPages().length };

  const page = source.getPage(slugs);
  if (!page) {
    const key = slugs.length === 1 ? `${slugs[0]}/${catalog.find((i) => i.slug === slugs[0])?.versions[0]?.slug}` : slugs.join("/");
    if (slugs.length <= 2 && entries[key]) throw redirect(entries[key]);
    throw new Response("Not found", { status: 404 });
  }

  return {
    home: false as const,
    entries,
    pageTree,
    path: page.path,
    url: page.url,
    infra: slugs[0],
    version: slugs[1],
    title: page.data.title,
    description: page.data.description,
    markdownUrl: `/llms.mdx${page.url}.md`,
  };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData || loaderData.home)
    return [{ title: `${site.name}: Hạ tầng và kiến trúc` }, { name: "description", content: site.description }];
  const infra = catalog.find((i) => i.slug === loaderData.infra);
  return [
    { title: `${loaderData.title} · ${infra?.title ?? ""} ${loaderData.version} | ${site.name}` },
    { name: "description", content: loaderData.description },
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

function SurroundItem({ item, next }: { item: { url: string; name: ReactNode }; next?: boolean }) {
  const Icon = next ? ArrowRight : ArrowLeft;
  return (
    <Link
      prefetch="intent"
      to={item.url}
      className={`group flex flex-col gap-1 rounded-2xl border p-4 text-sm transition-colors hover:bg-fd-accent/40 @max-md:col-span-full ${next ? "col-start-2 items-end text-end" : ""}`}
    >
      <span className="inline-flex items-center gap-1.5 text-fd-muted-foreground">
        {!next && <Icon className="size-3.5 transition-transform group-hover:-translate-x-0.5 text-zinc-500" />}
        {next ? "Bài sau" : "Bài trước"}
        {next && <Icon className="size-3.5 transition-transform group-hover:translate-x-0.5 text-zinc-500" />}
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
    <nav aria-label="Bài trước và bài sau" className="@container mt-8 grid grid-cols-2 gap-3">
      {prev && <SurroundItem item={prev} />}
      {next && <SurroundItem item={next} next />}
    </nav>
  );
}

function Article({
  path,
  url,
  markdownUrl,
  tab,
  deprecated,
}: {
  path: string;
  url: string;
  markdownUrl: string;
  tab?: Folder;
  deprecated?: { latest: string; url: string };
}) {
  const page = docs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);
  const { toc } = use(page.load());
  const Mdx = page.body;
  const folders = tab ? trail(tab.children, url).filter((f) => f.index?.url !== url || f !== tab) : [];
  const crumbs = folders.at(-1)?.index?.url === url ? folders.slice(0, -1) : folders;
  return (
    <>
      <div className="lg:col-span-6">
        <div className="relative border-b py-8">
          <Eyebrow tab={tab} folders={crumbs} title={page.title} />
          <h1 className="text-3xl font-bold tracking-tight text-pretty sm:text-4xl">{page.title}</h1>
          {page.description && <p className="mt-4 text-lg text-pretty text-fd-muted-foreground">{page.description}</p>}
          <div className="mt-6 flex flex-row flex-wrap items-center gap-2">
            <MarkdownCopyButton markdownUrl={markdownUrl} />
            <ViewOptionsPopover markdownUrl={markdownUrl} />
          </div>
        </div>
        <div className="mt-8 space-y-12 pb-24">
          {deprecated && (
            <div role="note" className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
              <TriangleWarning className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p>
                Bạn đang xem một phiên bản đã lỗi thời và không còn được duy trì.{" "}
                <Link prefetch="intent" to={deprecated.url} className="font-medium text-fd-foreground underline underline-offset-4">
                  Xem phiên bản {deprecated.latest}
                </Link>
              </p>
            </div>
          )}
          <DocsBody className="max-w-none">
            <Mdx components={useMDXComponents()} />
          </DocsBody>
          <Surround tab={tab} url={url} />
        </div>
      </div>
      <PageAside toc={toc} />
    </>
  );
}

function MobileArticle({
  path,
  markdownUrl,
  deprecated,
  version,
}: {
  path: string;
  markdownUrl: string;
  deprecated?: { latest: string; url: string };
  version: ReactNode;
}) {
  const page = docs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);
  const { toc } = use(page.load());
  const Mdx = page.body;
  return (
    <DocsPage toc={toc}>
      <DocsTitle>{page.title}</DocsTitle>
      <DocsDescription>{page.description}</DocsDescription>
      <div className="flex flex-row flex-wrap items-center gap-2 border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} />
        {version}
      </div>
      <DocsBody>
        {deprecated && (
          <div
            role="note"
            className="not-prose mb-8 flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm"
          >
            <TriangleWarning className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>
              Bạn đang xem một phiên bản đã lỗi thời và không còn được duy trì.{" "}
              <Link prefetch="intent" to={deprecated.url} className="font-medium text-fd-foreground underline underline-offset-4">
                Xem phiên bản {deprecated.latest}
              </Link>
            </p>
          </div>
        )}
        <Mdx components={useMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

function Hero({ entries, pages }: { entries: Record<string, string>; pages: number }) {
  const { setOpenSearch } = useSearchContext();
  return (
    <section className="relative isolate overflow-hidden border-b">
      <HeroFibers />
      <div className={`${HOME_CONTAINER} flex flex-col items-center gap-7 pt-20 pb-16 text-center md:pt-28 md:pb-20`}>
        <Badge variant="outline" className="h-7 gap-1.5 rounded-full bg-fd-background/80 px-3 text-fd-muted-foreground backdrop-blur">
          <Server className="text-zinc-500" />
          {catalog.length} bộ hạ tầng · {pages} bài viết
        </Badge>
        <h1 className="max-w-4xl text-4xl font-semibold tracking-tighter md:text-6xl lg:text-7xl">
          Hạ tầng và kiến trúc
          <br />
          phía sau DEFEAT
        </h1>
        <p className="max-w-2xl text-base text-balance text-fd-muted-foreground md:text-lg">
          Cấu trúc mã nguồn, máy chủ, cơ sở dữ liệu và quy trình triển khai của từng bộ hạ tầng, kèm lịch sử các phiên bản cũ.
        </p>
        <Button
          variant="outline"
          onClick={() => setOpenSearch(true)}
          className="h-14 w-full max-w-xl justify-start gap-3 rounded-2xl bg-fd-background/80 px-5 text-base text-fd-muted-foreground shadow-xl shadow-black/5 backdrop-blur hover:bg-fd-accent"
        >
          <Magnifier className="size-5 text-zinc-500" />
          <span className="flex-1 truncate text-left">Tìm trong IO, ví dụ: proxy, guard, Drizzle, Valkey…</span>
          <Kbd className="max-sm:hidden">⌘ K</Kbd>
        </Button>
        <nav aria-label="Đi tới hạ tầng" className="flex flex-wrap items-center justify-center gap-2 text-sm text-fd-muted-foreground">
          <span className="me-1 max-sm:hidden">Đi tới:</span>
          {catalog.map((i) => (
            <Button
              key={i.slug}
              asChild
              variant="outline"
              size="sm"
              className="h-8 gap-2 rounded-full bg-fd-background/80 ps-2 pe-3 backdrop-blur"
            >
              <Link prefetch="intent" to={entries[`${i.slug}/${latest(i)?.slug}`] ?? "/"}>
                <InfraIcon src={i.icon} className="size-4" />
                {i.title}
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

function topicsOf(tree: Root, url: string) {
  const infra = tree.children.find((n): n is Folder => n.type === "folder" && contains(n, url));
  const ver = infra?.children.find((n): n is Folder => n.type === "folder" && contains(n, url));
  if (!ver) return [];
  return tabsOf({ name: "", children: ver.children }).map((t) => ({ title: t.name, url: folderUrl(t) ?? "/", count: flatten([t]).length }));
}

function Catalog({ entries, tree }: { entries: Record<string, string>; tree: Root }) {
  return (
    <section id="ha-tang" className="scroll-mt-24 py-16 md:py-24">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium tracking-wider text-fd-muted-foreground uppercase">Danh mục</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Chọn hạ tầng và phiên bản</h2>
        <p className="mt-2 text-pretty text-fd-muted-foreground">
          Mỗi bộ hạ tầng gắn với một framework và ngôn ngữ. Phiên bản hiện hành được duy trì; phiên bản lỗi thời giữ lại để tra cứu và nâng
          cấp.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.map((i) => {
          const cur = latest(i);
          const curUrl = entries[`${i.slug}/${cur?.slug}`] ?? "/";
          const topics = topicsOf(tree, curUrl);
          const total = topics.reduce((n, t) => n + t.count, 0);
          return (
            <li key={i.slug} className="group relative flex flex-col rounded-2xl bg-fd-muted/60 p-1.5 dark:bg-fd-foreground/[0.035]">
              <InfraCover stack={[{ label: i.framework ?? i.title, icon: i.icon }]} accent={i.accent} glow={i.glow} />
              <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
                <Link
                  prefetch="intent"
                  to={curUrl}
                  className="text-lg leading-snug font-medium tracking-tight after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-fd-ring"
                >
                  {i.title}
                </Link>
                <p className="mt-1 text-xs text-fd-muted-foreground tabular-nums">
                  {[i.framework, i.language, `${topics.length} chủ đề`, `${total} bài`].filter(Boolean).join(" · ")}
                </p>
                {i.description && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-fd-muted-foreground">{i.description}</p>}
                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <div className="relative z-10 flex flex-wrap gap-1.5">
                    {i.versions.map((v) => (
                      <Link
                        prefetch="intent"
                        key={v.slug}
                        to={entries[`${i.slug}/${v.slug}`] ?? "/"}
                        aria-label={`Phiên bản ${v.title}`}
                        className="inline-flex h-6 items-center rounded-full bg-fd-background px-2.5 text-xs font-medium text-fd-muted-foreground shadow-[0_0_0_1px_var(--color-fd-border)] transition-colors hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
                      >
                        {v.title}
                      </Link>
                    ))}
                  </div>
                  <ArrowRight className="size-4 text-fd-muted-foreground transition-colors group-hover:text-fd-foreground" />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const HOME_NAV = [
  { id: "ha-tang", label: "Hạ tầng" },
  { id: "main", label: "Trang chủ", href: urls.main },
  { id: "help", label: "Trợ giúp", href: urls.help },
];

function HomeHeader() {
  const { setOpenSearch } = useSearchContext();
  return <SiteHeader nav={HOME_NAV} label="DEFEAT IO" onSearch={() => setOpenSearch(true)} />;
}

export default function Page({ loaderData }: Route.ComponentProps) {
  const data = useFumadocsLoader(loaderData);
  const tree = data.pageTree;
  const url = data.home ? "/" : data.url;
  const versionUrl = (i: string, v: string) => data.entries[`${i}/${v}`] ?? "/";

  const infraNode = tree.children.find((n): n is Folder => n.type === "folder" && contains(n, url));
  const versionNode = infraNode?.children.find((n): n is Folder => n.type === "folder" && contains(n, url));
  const tabNodes = versionNode ? tabsOf({ name: "", children: versionNode.children }) : [];
  const activeTab = tabNodes.find((t) => contains(t, url));

  const infra = catalog.find((i) => i.slug === (data.home ? "" : data.infra));
  const version = infra?.versions.find((v) => !data.home && v.slug === data.version);
  const newest = infra && latest(infra);

  const tabs: Tab[] = tabNodes.map((t) => ({ title: t.name, url: folderUrl(t) ?? "/", icon: t.icon, active: t === activeTab }));

  const sidebar = <Sidebar tab={activeTab} url={url} />;
  const mobile = useMobile();
  const deprecated =
    version?.status === "deprecated" && newest && newest.slug !== version.slug
      ? { latest: newest.title, url: versionUrl(infra!.slug, newest.slug) }
      : undefined;

  if (!data.home && mobile)
    return (
      <DocsLayout
        nav={{ title: <SiteLogo />, url: "/" }}
        links={[
          { text: "Trang chủ", url: urls.main, external: true },
          { text: "Trợ giúp", url: urls.help, external: true },
          { text: "Liên hệ hỗ trợ", url: `${urls.main}/contact`, external: true },
        ]}
        tree={{ name: infra?.title ?? "", children: versionNode?.children ?? [] }}
      >
        <MobileArticle
          key={data.path}
          path={data.path}
          markdownUrl={data.markdownUrl}
          version={<VersionSelect infra={infra} version={version} versionUrl={versionUrl} />}
          deprecated={deprecated}
        />
      </DocsLayout>
    );

  return (
    <div className="flex min-h-screen flex-col">
      {data.home ? <HomeHeader /> : <Header tabs={tabs} infra={infra} version={version} versionUrl={versionUrl} sidebar={sidebar} />}
      {data.home && <Hero entries={data.entries} pages={data.pages} />}
      <main className="relative min-h-[calc(100vh-var(--header-full))]">
        <div className={data.home ? HOME_CONTAINER : CONTAINER}>
          {data.home ? (
            <Catalog entries={data.entries} tree={tree} />
          ) : (
            <div className="flex flex-col lg:grid lg:grid-cols-10 lg:gap-10">
              <aside className="hidden overflow-y-auto py-8 lg:sticky lg:top-(--header-full) lg:col-span-2 lg:-ms-4 lg:block lg:max-h-[calc(100vh-var(--header-full))] lg:ps-4 lg:pe-6.5">
                {sidebar}
              </aside>
              <Article
                key={data.path}
                path={data.path}
                url={url}
                markdownUrl={data.markdownUrl}
                tab={activeTab}
                deprecated={
                  version?.status === "deprecated" && newest && newest.slug !== version.slug
                    ? { latest: newest.title, url: versionUrl(infra!.slug, newest.slug) }
                    : undefined
                }
              />
            </div>
          )}
        </div>
      </main>
      <Footer entries={data.entries} />
    </div>
  );
}
