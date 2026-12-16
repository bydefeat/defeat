import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { Kbd } from "@defeat/ui/components/kbd";
import type { Folder } from "fumadocs-core/page-tree";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { ArrowRight, BookOpen, Magnifier } from "defeat-icons-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Footer } from "~/components/footer";
import { HeroFibers } from "@defeat/ui/components/hero-fibers";
import { site } from "~/config/site";
import { homeOptions } from "~/lib/layout.shared";
import { SiteHeader } from "~/components/site-header";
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
      <Magnifier className="size-5 text-zinc-500" />
      <span className="flex-1 truncate text-left">Tìm hướng dẫn, ví dụ: Cloudflare, SMTP, Binance Pay…</span>
      <Kbd className="max-sm:hidden">⌘ K</Kbd>
    </Button>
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
    <Card className="grid gap-0 rounded-3xl bg-fd-muted/60 py-0 ring-0 lg:grid-cols-[24rem_1fr] dark:bg-fd-foreground/[0.035]">
      <div className="flex flex-col p-6 md:p-10">
        <span className="grid size-16 place-items-center overflow-hidden rounded-2xl bg-fd-background shadow-[0_0_0_1px_var(--color-fd-border),0_1px_2px_rgb(0_0_0/0.06)] [&_img]:size-full [&_img]:rounded-none">
          {folder.icon}
        </span>
        <h3 className="mt-8 text-2xl font-medium tracking-tight">{folder.name}</h3>
        {folder.description && <p className="mt-3 text-sm leading-relaxed text-pretty text-fd-muted-foreground">{folder.description}</p>}
        <p className="mt-6 flex items-center gap-2 text-sm text-fd-muted-foreground tabular-nums">
          <span>
            <span className="font-medium text-fd-foreground">{count}</span> bài viết
          </span>
          <span className="size-1 rounded-full bg-fd-muted-foreground/40" aria-hidden />
          <span>
            <span className="font-medium text-fd-foreground">{groups.length}</span> chủ đề
          </span>
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-10">
          {groups[0] && (
            <Button asChild className="rounded-full px-5">
              <Link prefetch="intent" to={groups[0].url}>
                Bắt đầu
                <ArrowRight className="text-zinc-500" />
              </Link>
            </Button>
          )}
          <Button
            asChild
            variant="ghost"
            className="rounded-full px-5 text-fd-muted-foreground hover:bg-transparent hover:text-fd-foreground"
          >
            <Link prefetch="intent" to={url}>
              Xem mục lục
            </Link>
          </Button>
        </div>
      </div>
      <nav
        aria-label={`Chủ đề ${text(folder.name)}`}
        className="m-2 grid content-start gap-x-10 rounded-[1.25rem] bg-fd-background px-6 py-4 shadow-[0_0_0_1px_var(--color-fd-border)] sm:grid-cols-2 md:px-8 md:py-6 lg:ml-0 xl:grid-cols-3"
      >
        {groups.map((g, i) => (
          <Link
            prefetch="intent"
            key={g.url}
            to={g.url}
            className="group flex items-baseline gap-4 border-b border-fd-border/60 py-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
          >
            <span className="w-5 shrink-0 text-xs text-fd-muted-foreground/60 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1 leading-snug font-medium text-fd-foreground/80 transition-colors group-hover:text-fd-foreground">
              {g.title}
            </span>
            <span className="shrink-0 text-xs text-fd-muted-foreground tabular-nums">{g.count}</span>
          </Link>
        ))}
      </nav>
    </Card>
  );
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { tree, products, groups, popular } = useFumadocsLoader(loaderData);
  const folders = tree.children.filter((n): n is Folder => n.type === "folder");
  const productFolders = products.map((p) => ({ ...p, folder: folders.find((f) => folderUrl(f) === p.url) })).filter((p) => p.folder);
  const total = products.reduce((n, p) => n + p.count, 0);
  return (
    <HomeLayout {...homeOptions}>
      <SiteHeader />
      <section className="relative isolate overflow-hidden border-b">
        <HeroFibers />
        <div className="mx-auto flex w-full max-w-(--fd-layout-width) flex-col items-center gap-7 px-4 pt-20 pb-16 text-center md:px-6 md:pt-28 md:pb-20">
          <Badge variant="outline" className="h-7 gap-1.5 rounded-full bg-fd-background/80 px-3 text-fd-muted-foreground backdrop-blur">
            <BookOpen className="text-zinc-500" />
            {total} bài hướng dẫn cho người quản trị
          </Badge>
          <h1 className="max-w-4xl text-4xl font-semibold tracking-tighter md:text-6xl lg:text-7xl">
            Hướng dẫn quản trị
            <br />
            website DEFEAT
          </h1>
          <p className="max-w-2xl text-base text-balance text-fd-muted-foreground md:text-lg">
            Từ cài đặt máy chủ, kết nối cổng thanh toán đến xử lý sự cố. Từng bước rõ ràng, kèm ảnh chụp màn hình thật.
          </p>
          <SearchButton />
          <nav aria-label="Đi tới sản phẩm" className="flex flex-wrap items-center justify-center gap-2 text-sm text-fd-muted-foreground">
            <span className="me-1 max-sm:hidden">Đi tới:</span>
            {products.map((p) => (
              <Button
                key={p.url}
                asChild
                variant="outline"
                size="sm"
                className="h-8 gap-2 rounded-full bg-fd-background/80 ps-1.5 pe-3 backdrop-blur"
              >
                <Link prefetch="intent" to={p.url}>
                  {p.logo && <img src={p.logo} alt="" width={20} height={20} className="size-5 rounded-full object-cover" />}
                  {p.name}
                </Link>
              </Button>
            ))}
          </nav>
        </div>
      </section>

      <main className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-16 md:px-6 md:py-24">
        <section id="san-pham" className="scroll-mt-24">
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
          <section id="bai-viet" className="mt-24 scroll-mt-24">
            <SectionHeading
              eyebrow="Bắt đầu nhanh"
              title="Bài viết nên đọc trước"
              description="Những hướng dẫn giúp bạn đưa website vào hoạt động nhanh nhất."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {popular.map((p, i) => (
                <Link
                  prefetch="intent"
                  key={p.url}
                  to={p.url}
                  className="group flex min-h-60 flex-col rounded-2xl bg-fd-muted/60 p-6 focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none dark:bg-fd-foreground/[0.035]"
                >
                  <span className="flex items-center justify-between text-xs text-fd-muted-foreground">
                    <span className="font-medium">{p.space}</span>
                    <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="mt-10 text-lg leading-snug font-medium tracking-tight text-balance">{p.title}</span>
                  {p.description && (
                    <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-fd-muted-foreground">{p.description}</span>
                  )}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-medium text-fd-muted-foreground transition-colors group-hover:text-fd-foreground">
                    Đọc bài
                    <ArrowRight className="size-3.5 text-zinc-500" />
                  </span>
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
