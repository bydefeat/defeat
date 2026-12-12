import type { Folder, Root } from "fumadocs-core/page-tree";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsBody, MarkdownCopyButton, ViewOptionsPopover } from "fumadocs-ui/layouts/spacious/page";
import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { HeroFibers } from "@defeat/ui/components/hero-fibers";
import { Kbd } from "@defeat/ui/components/kbd";
import { ArrowLeft, ArrowRight, ChevronRight, Magnifier, Server, TriangleWarning } from "defeat-icons-react";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Fragment, use, type ReactNode } from "react";
import { Link, redirect } from "react-router";
import { PageAside } from "~/components/aside";
import { Footer } from "~/components/footer";
import { SiteHeader } from "@defeat/ui/components/site-header";
import { Header, InfraIcon, StatusBadge, type Tab } from "~/components/header";
import { useMDXComponents } from "~/components/mdx";
import { Sidebar } from "~/components/sidebar";
import { site } from "~/config/site";
import { catalog, latest } from "~/lib/catalog";
import { docs, source } from "~/lib/source";
import { contains, flatten, folderUrl, tabsOf, trail } from "~/lib/tree";
import type { Route } from "./+types/docs";

const CONTAINER = "mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8";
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

function SurroundItem({ item, next }: { item: { url: string; name: ReactNode }; next?: boolean }) {
  const Icon = next ? ArrowRight : ArrowLeft;
  return (
    <Link
      to={item.url}
      className={`group flex flex-col gap-1 rounded-2xl border p-4 text-sm transition-colors hover:bg-fd-accent/40 @max-md:col-span-full ${next ? "col-start-2 items-end text-end" : ""}`}
    >
      <span className="inline-flex items-center gap-1.5 text-fd-muted-foreground">
        {!next && <Icon className="size-3.5 transition-transform group-hover:-translate-x-0.5" />}
        {next ? "Bài sau" : "Bài trước"}
        {next && <Icon className="size-3.5 transition-transform group-hover:translate-x-0.5" />}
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
                <Link to={deprecated.url} className="font-medium text-fd-foreground underline underline-offset-4">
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

function Hero({ entries, pages }: { entries: Record<string, string>; pages: number }) {
  const { setOpenSearch } = useSearchContext();
  return (
    <section className="relative isolate overflow-hidden border-b">
      <HeroFibers />
      <div className={`${HOME_CONTAINER} flex flex-col items-center gap-7 pt-20 pb-16 text-center md:pt-28 md:pb-20`}>
        <Badge variant="outline" className="h-7 gap-1.5 rounded-full bg-fd-background/80 px-3 text-fd-muted-foreground backdrop-blur">
          <Server />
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
          <Magnifier className="size-5" />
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
              <Link to={entries[`${i.slug}/${latest(i)?.slug}`] ?? "/"}>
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
      <div className="flex flex-col gap-6">
        {catalog.map((i) => {
          const cur = latest(i);
          const curUrl = entries[`${i.slug}/${cur?.slug}`] ?? "/";
          const topics = topicsOf(tree, curUrl);
          const total = topics.reduce((n, t) => n + t.count, 0);
          return (
            <article key={i.slug} className="grid gap-0 rounded-3xl bg-fd-muted/60 lg:grid-cols-[24rem_1fr] dark:bg-fd-foreground/[0.035]">
              <div className="flex flex-col p-6 md:p-10">
                <span className="grid size-16 place-items-center rounded-2xl bg-fd-background shadow-[0_0_0_1px_var(--color-fd-border),0_1px_2px_rgb(0_0_0/0.06)]">
                  <InfraIcon src={i.icon} className="size-8" />
                </span>
                <h3 className="mt-8 text-2xl font-medium tracking-tight">{i.title}</h3>
                {i.description && <p className="mt-3 text-sm leading-relaxed text-pretty text-fd-muted-foreground">{i.description}</p>}
                <p className="mt-6 flex items-center gap-2 text-sm text-fd-muted-foreground tabular-nums">
                  <span>
                    <span className="font-medium text-fd-foreground">{total}</span> bài viết
                  </span>
                  <span className="size-1 rounded-full bg-fd-muted-foreground/40" aria-hidden />
                  <span>
                    <span className="font-medium text-fd-foreground">{topics.length}</span> chủ đề
                  </span>
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-10">
                  <Button asChild className="rounded-full px-5">
                    <Link to={curUrl}>
                      Bắt đầu
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="m-2 flex flex-col rounded-[1.25rem] bg-fd-background px-6 py-4 shadow-[0_0_0_1px_var(--color-fd-border)] md:px-8 md:py-6 lg:ml-0">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border/60 pb-4">
                  <p className="flex items-center gap-2 text-sm text-fd-muted-foreground">
                    {[i.framework, i.language].filter(Boolean).map((t, n) => (
                      <Fragment key={t}>
                        {n > 0 && <span className="size-1 rounded-full bg-fd-muted-foreground/40" aria-hidden />}
                        <span className="font-medium text-fd-foreground">{t}</span>
                      </Fragment>
                    ))}
                  </p>
                  <nav aria-label={`Phiên bản ${i.title}`} className="flex flex-wrap gap-1.5">
                    {i.versions.map((v) => (
                      <Link
                        key={v.slug}
                        to={entries[`${i.slug}/${v.slug}`] ?? "/"}
                        aria-current={v.slug === cur?.slug ? "true" : undefined}
                        className="inline-flex h-7 items-center gap-2 rounded-full ps-3 pe-1.5 text-xs font-medium text-fd-muted-foreground shadow-[0_0_0_1px_var(--color-fd-border)] transition-colors hover:text-fd-foreground aria-[current]:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
                      >
                        {v.title}
                        <StatusBadge status={v.status} />
                      </Link>
                    ))}
                  </nav>
                </div>
                <nav aria-label={`Chủ đề ${i.title}`} className="grid content-start gap-x-10 sm:grid-cols-2 xl:grid-cols-3">
                  {topics.map((t, n) => (
                    <Link
                      key={t.url}
                      to={t.url}
                      className="group flex items-baseline gap-4 border-b border-fd-border/60 py-4 text-sm focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
                    >
                      <span className="w-5 shrink-0 text-xs text-fd-muted-foreground/60 tabular-nums">
                        {String(n + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1 leading-snug font-medium text-fd-foreground/80 transition-colors group-hover:text-fd-foreground">
                        {t.title}
                      </span>
                      <span className="shrink-0 text-xs text-fd-muted-foreground tabular-nums">{t.count}</span>
                    </Link>
                  ))}
                </nav>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

const HOME_NAV = [{ id: "ha-tang", label: "Hạ tầng" }];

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
