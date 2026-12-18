import type { Folder, Root } from "fumadocs-core/page-tree";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { MarkdownCopyButton, ViewOptionsPopover } from "fumadocs-ui/layouts/spacious/page";
import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { HeroFibers } from "@defeat/ui/components/hero-fibers";
import { Kbd } from "@defeat/ui/components/kbd";
import { SiteHeader } from "@defeat/ui/components/site-header";
import { ArrowRight, BookOpen, Magnifier } from "defeat-icons-react";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Suspense, use } from "react";
import { Link, redirect } from "react-router";
import { Footer } from "~/components/footer";
import { InfraIcon } from "~/components/header";
import { useMDXComponents } from "~/components/mdx";
import { COUNTS, DocShell, NAV, TAB_TITLES, tabsOfPackage } from "~/components/shell";
import { site, urls } from "~/config/site";
import { catalog, packageOf, type Package, type Upcoming, upcoming } from "~/lib/catalog";
import { STRINGS } from "~/lib/strings";
import { settled } from "~/lib/reference";
import { docs, source } from "~/lib/source";
import { contains, folderUrl } from "~/lib/tree";
import type { Route } from "./+types/docs";

const HOME_CONTAINER = "mx-auto w-full max-w-350 px-4 md:px-6";

async function guide(slugs: string[]) {
  const page = source.getPage(slugs);
  if (!page) return;
  const pkgFolder = source
    .getPageTree()
    .children.find((n): n is Folder => n.type === "folder" && !!folderUrl(n)?.startsWith(`/${slugs[0]}/`));
  const tabFolder = pkgFolder?.children.find((n): n is Folder => n.type === "folder" && contains(n, page.url));
  return {
    page: { path: page.path, url: page.url, title: page.data.title, description: page.data.description },
    tree: tabFolder ? await source.serializePageTree({ name: "", children: [tabFolder] }) : undefined,
  };
}

export async function loader({ params }: Route.LoaderArgs) {
  const slugs = (params["*"] ?? "").split("/").filter(Boolean);
  if (slugs.length === 0) return { home: true as const };
  if (slugs.length === 1 && packageOf(slugs[0])) throw redirect(`/${slugs[0]}/guide`);
  const found = await guide(slugs);
  if (!found) throw new Response("Not found", { status: 404 });
  return { home: false as const, pkg: slugs[0], tab: slugs[1], page: found.page, tree: found.tree };
}

const loaded = new Map();
const loadPage = (path: string) => settled(loaded, path, () => docs.getPage(path)!.load());

export async function clientLoader({ serverLoader }: Route.ClientLoaderArgs) {
  const data = await serverLoader();
  if (!data.home) {
    await loadPage(data.page.path);
  }
  return data;
}

export function meta({ loaderData }: Route.MetaArgs) {
  const t = STRINGS;
  if (!loaderData || loaderData.home)
    return [
      { title: `${site.name}: ${t.title}` },
      { name: "description", content: t.description },
      { tagName: "link", rel: "alternate", type: "text/markdown", href: "/llms.txt" },
    ];
  const { page } = loaderData;
  return [
    { title: `${page.title} · ${packageOf(loaderData.pkg)?.title ?? ""} | ${site.name}` },
    { name: "description", content: page.description },
    { tagName: "link", rel: "alternate", type: "text/markdown", href: `/llms.mdx${page.url}.md` },
  ];
}

type GuidePage = NonNullable<Awaited<ReturnType<typeof guide>>>["page"];

function Guide({ pkg, tab, data, tree }: { pkg: string; tab: string; data: GuidePage; tree?: Root }) {
  const page = docs.getPage(data.path);
  if (!page) throw new Error(`unknown page: ${data.path}`);
  const { toc } = use(loadPage(data.path));
  const Mdx = page.body;
  const markdownUrl = `/llms.mdx${data.url}.md`;
  return (
    <DocShell
      pkg={pkg}
      tab={tab}
      folder={tree?.children.find((n): n is Folder => n.type === "folder")}
      url={data.url}
      title={page.title}
      description={page.description}
      toc={toc}
      actions={
        <>
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover markdownUrl={markdownUrl} />
        </>
      }
    >
      <Mdx components={useMDXComponents()} />
    </DocShell>
  );
}

function Hero({ total }: { total: number }) {
  const { setOpenSearch } = useSearchContext();
  const t = STRINGS;
  return (
    <section className="relative isolate overflow-hidden border-b">
      <HeroFibers />
      <div className={`${HOME_CONTAINER} flex flex-col items-center gap-7 pt-20 pb-16 text-center md:pt-28 md:pb-20`}>
        <Badge variant="outline" className="h-7 gap-1.5 rounded-full bg-fd-background/80 px-3 text-fd-muted-foreground backdrop-blur">
          <BookOpen className="text-zinc-500" />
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
          <Magnifier className="size-5 text-zinc-500" />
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
              <Link prefetch="intent" to={`/${p.slug}/guide`}>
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

function PackageCard({ pkg }: { pkg: Package }) {
  const count = COUNTS[pkg.slug] ?? 0;
  const t = STRINGS;
  const tabs = tabsOfPackage(pkg.slug);
  const functions = NAV[pkg.slug]?.functions?.filter((e) => !e.startsWith("---")).length ?? 0;
  return (
    <li className="group relative flex flex-col rounded-2xl bg-fd-muted/60 p-1.5 dark:bg-fd-foreground/[0.035]">
      <InfraCover stack={[{ label: pkg.title, icon: pkg.icon }]} accent={pkg.icon} />
      <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
        <Link
          prefetch="intent"
          to={`/${pkg.slug}/guide`}
          className="text-lg leading-snug font-medium tracking-tight after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-fd-ring"
        >
          {pkg.title}
        </Link>
        <p className="mt-1 text-xs text-fd-muted-foreground tabular-nums">
          {[pkg.tagline, functions ? t.functions(functions) : undefined, t.pages(count)].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-fd-muted-foreground">{pkg.description}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="relative z-10 flex flex-wrap gap-1.5">
            {tabs.map((tab) => (
              <Link
                prefetch="intent"
                key={tab}
                to={`/${pkg.slug}/${tab}`}
                className="inline-flex h-6 items-center rounded-full bg-fd-background px-2.5 text-xs font-medium text-fd-muted-foreground shadow-[0_0_0_1px_var(--color-fd-border)] transition-colors hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none"
              >
                {TAB_TITLES[tab]}
              </Link>
            ))}
          </div>
          <ArrowRight className="size-4 text-fd-muted-foreground transition-colors group-hover:text-fd-foreground" />
        </div>
      </div>
    </li>
  );
}

function UpcomingCard({ pkg }: { pkg: Upcoming }) {
  return (
    <li className="relative flex flex-col rounded-2xl bg-fd-muted/60 p-1.5 dark:bg-fd-foreground/[0.035]">
      <InfraCover stack={[{ label: pkg.title, icon: pkg.icon }]} accent={pkg.icon} />
      <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
        <p className="text-lg leading-snug font-medium tracking-tight">{pkg.title}</p>
        <p className="mt-1 text-xs text-fd-muted-foreground">{pkg.tagline}</p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-fd-muted-foreground">{pkg.description}</p>
        <div className="mt-auto pt-5">
          <span className="inline-flex h-6 items-center rounded-full bg-fd-background px-2.5 text-xs font-medium text-fd-muted-foreground shadow-[0_0_0_1px_var(--color-fd-border)]">
            {STRINGS.comingSoon}
          </span>
        </div>
      </div>
    </li>
  );
}

function Catalog() {
  const t = STRINGS;
  return (
    <section id="packages" className="scroll-mt-24 py-16 md:py-24">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium tracking-wider text-fd-muted-foreground uppercase">{t.catalogEyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{t.catalogTitle}</h2>
        <p className="mt-2 text-pretty text-fd-muted-foreground">{t.catalogText}</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {catalog.map((p) => (
          <PackageCard key={p.slug} pkg={p} />
        ))}
        {upcoming.map((p) => (
          <UpcomingCard key={p.slug} pkg={p} />
        ))}
      </ul>
    </section>
  );
}

const HOME_NAV = [
  { id: "packages", label: "Packages" },
  { id: "main", label: "Home", href: urls.main },
  { id: "help", label: "Help", href: urls.help },
  { id: "io", label: "Infrastructure", href: urls.io },
];

function HomeHeader() {
  const { setOpenSearch } = useSearchContext();
  return <SiteHeader nav={HOME_NAV} label="DEFEAT Docs" onSearch={() => setOpenSearch(true)} />;
}

export default function Page({ loaderData }: Route.ComponentProps) {
  const data = useFumadocsLoader(loaderData);

  if (data.home)
    return (
      <div className="flex min-h-screen flex-col">
        <HomeHeader />
        <Hero total={Object.values(COUNTS).reduce((a, b) => a + b, 0)} />
        <main className="relative min-h-[calc(100vh-var(--header-full))]">
          <div className={HOME_CONTAINER}>
            <Catalog />
          </div>
        </main>
        <Footer />
      </div>
    );

  return (
    <Suspense>
      <Guide
        key={data.page.path}

        pkg={data.pkg}
        tab={data.tab}
        data={data.page}
        tree={data.tree as Root | undefined}
      />
    </Suspense>
  );
}
