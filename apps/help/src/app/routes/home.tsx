import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { Kbd } from "@defeat/ui/components/kbd";
import type { Folder } from "fumadocs-core/page-tree";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { ArrowRightIcon, ArrowUpRightIcon, LifeBuoyIcon, SearchIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Footer } from "~/components/footer";
import { site } from "~/config/site";
import { baseOptions } from "~/lib/layout.shared";
import { folderUrl, groupFolder, text } from "~/lib/overview";
import { source } from "~/lib/source";
import type { Route } from "./+types/home";

export async function loader() {
  const pages = source.getPages();
  const kind = Object.fromEntries(pages.filter((p) => p.slugs.length === 1).map((p) => [p.url, p.data.kind ?? "general"]));
  const count = (url: string) => pages.filter((p) => p.url.startsWith(`${url}/`)).length;
  const folders = source.getPageTree().children.filter((n): n is Folder => n.type === "folder");
  const products = folders.filter((f) => kind[folderUrl(f) ?? ""] === "product");
  const urls = new Set(products.map((f) => folderUrl(f)));
  return {
    tree: await source.serializePageTree(source.getPageTree()),
    products: products.map((f) => ({
      url: folderUrl(f) ?? "",
      name: text(f.name),
      count: count(folderUrl(f) ?? ""),
      logo: pages.find((p) => p.url === folderUrl(f))?.data.logo,
    })),
    groups: Object.fromEntries(
      products.map((f) => [
        folderUrl(f) ?? "",
        groupFolder(f, () => undefined, folderUrl(f)).map((g) => ({
          title: g.title || g.pages[0].name,
          url: g.pages[0].url,
          count: g.pages.length,
        })),
      ]),
    ),
    popular: pages
      .filter((p) => p.data.popular && urls.has(`/${p.slugs[0]}`))
      .map((p) => ({
        url: p.url,
        title: p.data.title,
        description: p.data.description,
        space: text(folders.find((f) => folderUrl(f) === `/${p.slugs[0]}`)?.name),
      })),
  };
}

export function meta() {
  return [{ title: site.name }, { name: "description", content: site.description }];
}

function SearchButton() {
  const { setOpenSearch } = useSearchContext();
  return (
    <Button
      variant="outline"
      onClick={() => setOpenSearch(true)}
      className="h-14 w-full max-w-xl justify-start gap-3 rounded-2xl bg-fd-background/80 px-5 text-base text-fd-muted-foreground shadow-xl shadow-black/5 backdrop-blur hover:bg-fd-accent"
    >
      <SearchIcon className="size-5" />
      <span className="flex-1 truncate text-left">Tìm bài viết, ví dụ: cài đặt, cổng thanh toán…</span>
      <Kbd className="max-sm:hidden">⌘ K</Kbd>
    </Button>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-base font-semibold text-fd-foreground tabular-nums">{value}</span>
      <span>{label}</span>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="text-xs font-medium tracking-wider text-fd-muted-foreground uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
      <p className="mt-2 text-fd-muted-foreground">{description}</p>
    </div>
  );
}

type Group = { title: ReactNode; url: string; count: number };

function ProductCard({ folder, count, groups }: { folder: Folder; count: number; groups: Group[] }) {
  const url = folderUrl(folder) ?? "/";
  return (
    <Card className="group/card grid gap-0 overflow-hidden bg-fd-card py-0 ring-fd-border transition-shadow hover:shadow-xl hover:shadow-black/5 lg:grid-cols-[22rem_1fr]">
      <div className="relative flex flex-col gap-5 p-6 md:p-8">
        <div className="absolute inset-0 -z-0 bg-[radial-gradient(ellipse_80%_60%_at_0%_0%,color-mix(in_oklab,var(--color-fd-foreground)_5%,transparent),transparent)]" />
        <span className="relative grid size-14 place-items-center overflow-hidden rounded-2xl border bg-fd-secondary shadow-sm [&_img]:size-full [&_img]:rounded-none">
          {folder.icon}
        </span>
        <div className="relative">
          <h3 className="text-xl font-semibold tracking-tight">{folder.name}</h3>
          {folder.description && <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">{folder.description}</p>}
        </div>
        <div className="relative flex flex-wrap gap-2">
          <Badge variant="secondary">{count} bài viết</Badge>
          <Badge variant="outline">{groups.length} chủ đề</Badge>
        </div>
        <div className="relative mt-auto flex flex-wrap gap-2 pt-2">
          {groups[0] && (
            <Button asChild className="rounded-full">
              <Link to={groups[0].url}>
                Bắt đầu
                <ArrowRightIcon />
              </Link>
            </Button>
          )}
          <Button asChild variant="outline" className="rounded-full">
            <Link to={url}>Mục lục</Link>
          </Button>
        </div>
      </div>
      <nav
        aria-label={`Chủ đề ${text(folder.name)}`}
        className="grid grid-cols-2 gap-px border-t bg-fd-border lg:border-t-0 lg:border-l xl:grid-cols-3"
      >
        {groups.map((g) => (
          <Link
            key={g.url}
            to={g.url}
            className="group flex items-center justify-between gap-3 bg-fd-card px-4 py-3.5 text-sm transition-colors hover:bg-fd-accent sm:px-5 sm:py-4"
          >
            <span className="min-w-0">
              <span className="block leading-snug font-medium">{g.title}</span>
              <span className="text-xs text-fd-muted-foreground">{g.count} bài</span>
            </span>
            <ArrowRightIcon className="size-4 shrink-0 -translate-x-1 text-fd-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
          </Link>
        ))}
        {groups.length % 2 !== 0 && <div className="bg-fd-card xl:hidden" />}
        {groups.length % 3 !== 0 && (
          <div className="hidden bg-fd-card xl:block" style={{ gridColumn: `span ${3 - (groups.length % 3)}` }} />
        )}
      </nav>
    </Card>
  );
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { tree, products, groups, popular } = useFumadocsLoader(loaderData);
  const folders = tree.children.filter((n): n is Folder => n.type === "folder");
  const productFolders = products.map((p) => ({ ...p, folder: folders.find((f) => folderUrl(f) === p.url) })).filter((p) => p.folder);
  const total = products.reduce((n, p) => n + p.count, 0);
  const topics = Object.values(groups).reduce((n, g) => n + g.length, 0);
  return (
    <HomeLayout {...baseOptions()}>
      <section className="relative isolate overflow-hidden border-b">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-fd-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-fd-border)_1px,transparent_1px)] mask-[radial-gradient(ellipse_60%_70%_at_50%_0%,black,transparent)] bg-size-[48px_48px] opacity-60" />
        <div className="absolute top-0 left-1/2 -z-10 h-80 w-[min(56rem,100%)] -translate-x-1/2 rounded-full bg-fd-foreground/[0.06] blur-3xl" />
        <div className="mx-auto flex w-full max-w-(--fd-layout-width) flex-col items-center gap-7 px-4 pt-20 pb-16 text-center md:px-6 md:pt-28 md:pb-20">
          <Badge variant="outline" className="h-7 gap-1.5 rounded-full bg-fd-background px-3 text-fd-muted-foreground">
            <LifeBuoyIcon />
            {site.name}
          </Badge>
          <h1 className="max-w-4xl text-4xl font-semibold tracking-tighter text-balance md:text-6xl lg:text-7xl">{site.title}</h1>
          <p className="max-w-2xl text-base text-balance text-fd-muted-foreground md:text-lg">{site.description}</p>
          <SearchButton />
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-fd-muted-foreground">
            <Stat value={products.length} label="sản phẩm" />
            <span className="size-1 rounded-full bg-fd-border" />
            <Stat value={total} label="bài hướng dẫn" />
            <span className="size-1 rounded-full bg-fd-border" />
            <Stat value={topics} label="chủ đề" />
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-16 md:px-6 md:py-24">
        <section>
          <SectionHeading
            eyebrow="Sản phẩm"
            title="Chọn sản phẩm bạn đang dùng"
            description="Từ cài đặt máy chủ đến cấu hình thanh toán, mỗi sản phẩm có bộ hướng dẫn riêng cho người quản trị."
          />
          <div className="flex flex-col gap-6">
            {productFolders.map((p) => (
              <ProductCard key={p.url} folder={p.folder as Folder} count={p.count} groups={groups[p.url] ?? []} />
            ))}
          </div>
        </section>

        {popular.length > 0 && (
          <section className="mt-24">
            <SectionHeading
              eyebrow="Bắt đầu nhanh"
              title="Bài viết nên đọc trước"
              description="Những hướng dẫn giúp bạn đưa website vào hoạt động nhanh nhất."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {popular.map((p) => (
                <Link
                  key={p.url}
                  to={p.url}
                  className="group relative flex flex-col gap-2 rounded-xl border bg-fd-card p-5 transition-all hover:-translate-y-0.5 hover:border-fd-foreground/20 hover:shadow-lg hover:shadow-black/5"
                >
                  <span className="text-xs font-medium text-fd-muted-foreground">{p.space}</span>
                  <span className="pr-6 font-semibold leading-snug">{p.title}</span>
                  {p.description && <span className="line-clamp-3 text-sm text-fd-muted-foreground">{p.description}</span>}
                  <ArrowUpRightIcon className="absolute top-5 right-5 size-4 text-fd-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fd-foreground" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer products={products} />
    </HomeLayout>
  );
}
