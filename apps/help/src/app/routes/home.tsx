import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "@defeat/ui/components/card";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@defeat/ui/components/item";
import { Kbd } from "@defeat/ui/components/kbd";
import { Separator } from "@defeat/ui/components/separator";
import type { Folder } from "fumadocs-core/page-tree";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { ArrowRightIcon, ChevronRightIcon, LifeBuoyIcon, SearchIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Footer } from "~/components/footer";
import { site } from "~/config/site";
import { baseOptions } from "~/lib/layout.shared";
import { folderUrl, groupFolder, text } from "~/lib/overview";
import { source } from "~/lib/source";
import type { Route } from "./+types/home";

const KINDS = [["product", "Sản phẩm", "Tài liệu cài đặt, cấu hình và vận hành cho từng sản phẩm."]] as const;

export async function loader() {
  const pages = source.getPages();
  const kind = Object.fromEntries(pages.filter((p) => p.slugs.length === 1).map((p) => [p.url, p.data.kind ?? "general"]));
  const count = (url: string) => pages.filter((p) => p.url.startsWith(`${url}/`)).length;
  const folders = source.getPageTree().children.filter((n): n is Folder => n.type === "folder");
  const spaceName = (url: string) => folders.find((f) => folderUrl(f) === url)?.name;
  return {
    tree: await source.serializePageTree(source.getPageTree()),
    kind,
    counts: Object.fromEntries(Object.keys(kind).map((url) => [url, count(url)])),
    groups: Object.fromEntries(
      folders.map((f) => [
        folderUrl(f) ?? "",
        groupFolder(f, () => undefined, folderUrl(f)).map((g) => ({
          title: g.title || g.pages[0].name,
          url: g.pages[0].url,
          count: g.pages.length,
        })),
      ]),
    ),
    popular: pages
      .filter((p) => p.data.popular)
      .map((p) => ({ url: p.url, title: p.data.title, description: p.data.description, space: text(spaceName(`/${p.slugs[0]}`)) })),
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
      className="h-13 w-full max-w-xl justify-start gap-3 rounded-full bg-fd-background px-5 text-base text-fd-muted-foreground shadow-lg shadow-black/5 hover:bg-fd-accent"
    >
      <SearchIcon className="size-4.5" />
      <span className="flex-1 truncate text-left">Tìm bài viết, ví dụ: cài đặt</span>
      <Kbd className="max-sm:hidden">⌘ K</Kbd>
    </Button>
  );
}

function SectionHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-1 text-sm text-fd-muted-foreground">{description}</p>}
    </div>
  );
}

type Group = { title: string; url: string; count: number };

function SpaceCard({ folder, count, groups }: { folder: Folder; count: number; groups: Group[] }) {
  const url = folderUrl(folder) ?? "/";
  return (
    <Card className="h-full gap-0 bg-fd-card py-0 ring-fd-border">
      <Link
        to={url}
        className="group flex items-start gap-4 p-5 transition-colors outline-none hover:bg-fd-accent/50 focus-visible:bg-fd-accent"
      >
        <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border bg-fd-secondary text-fd-muted-foreground [&_img]:rounded-none [&_svg]:size-5">
          {folder.icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <CardTitle className="text-lg font-semibold">{folder.name}</CardTitle>
            <Badge variant="secondary">{count} bài viết</Badge>
          </div>
          {folder.description && <CardDescription className="mt-1.5 text-fd-muted-foreground">{folder.description}</CardDescription>}
        </div>
      </Link>
      {groups.length > 0 && (
        <>
          <Separator className="bg-fd-border" />
          <CardContent className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-x-4 p-3">
            {groups.map((g) => (
              <Link
                key={g.url}
                to={g.url}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
              >
                <ChevronRightIcon className="size-3.5 shrink-0 opacity-60" />
                <span className="flex-1 truncate">{g.title}</span>
                <span className="text-xs tabular-nums opacity-70">{g.count}</span>
              </Link>
            ))}
          </CardContent>
        </>
      )}
      <CardFooter className="border-fd-border bg-fd-secondary/40 px-5 py-3">
        <Link to={url} className="inline-flex items-center gap-1.5 text-sm font-medium text-fd-foreground hover:underline">
          Xem tất cả hướng dẫn
          <ArrowRightIcon className="size-3.5" />
        </Link>
      </CardFooter>
    </Card>
  );
}

function Section({ children }: { children: ReactNode }) {
  return <section className="mt-16 first:mt-0">{children}</section>;
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { tree, kind, counts, groups, popular } = useFumadocsLoader(loaderData);
  const folders = tree.children.filter((n): n is Folder => n.type === "folder");
  return (
    <HomeLayout {...baseOptions()}>
      <section className="relative isolate overflow-hidden border-b">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-fd-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-fd-border)_1px,transparent_1px)] mask-[radial-gradient(ellipse_70%_80%_at_50%_0%,black,transparent)] bg-size-[56px_56px] opacity-50" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,color-mix(in_oklab,var(--color-fd-primary)_10%,transparent),transparent)]" />
        <div className="mx-auto flex w-full max-w-(--fd-layout-width) flex-col items-center gap-6 px-4 pt-20 pb-20 text-center md:px-6 md:pt-28 md:pb-24">
          <Badge variant="outline" className="h-7 gap-1.5 rounded-full bg-fd-background px-3 text-fd-muted-foreground">
            <LifeBuoyIcon />
            {site.name}
          </Badge>
          <h1 className="max-w-5xl text-4xl font-semibold tracking-tight text-balance md:text-5xl lg:text-6xl">{site.title}</h1>
          <p className="max-w-2xl text-base text-balance text-fd-muted-foreground md:text-lg">{site.description}</p>
          <SearchButton />
        </div>
      </section>
      <main className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-16 md:px-6 md:py-20">
        {KINDS.map(([k, label, description]) => {
          const list = folders.filter((f) => kind[folderUrl(f) ?? ""] === k);
          if (!list.length) return null;
          return (
            <Section key={k}>
              <SectionHeading title={label} description={description} />
              <div className="grid gap-4 lg:grid-cols-[repeat(auto-fit,minmax(24rem,1fr))]">
                {list.map((f) => (
                  <SpaceCard
                    key={folderUrl(f)}
                    folder={f}
                    count={counts[folderUrl(f) ?? ""] ?? 0}
                    groups={groups[folderUrl(f) ?? ""] ?? []}
                  />
                ))}
              </div>
            </Section>
          );
        })}
        {popular.length > 0 && (
          <Section>
            <SectionHeading title="Bài viết phổ biến" description="Các hướng dẫn nên xem trước khi bắt đầu." />
            <div className="grid gap-2 md:grid-cols-2">
              {popular.map((p) => (
                <Item
                  key={p.url}
                  asChild
                  variant="outline"
                  className="border-fd-border items-start bg-fd-card px-4 py-3.5 hover:bg-fd-accent!"
                >
                  <Link to={p.url}>
                    <ItemContent className="min-w-0">
                      <span className="text-xs font-medium text-fd-muted-foreground">{p.space}</span>
                      <ItemTitle className="text-[0.9375rem]">{p.title}</ItemTitle>
                      {p.description && <ItemDescription className="text-fd-muted-foreground">{p.description}</ItemDescription>}
                    </ItemContent>
                    <ItemActions className="self-center">
                      <ChevronRightIcon className="size-4 text-fd-muted-foreground" />
                    </ItemActions>
                  </Link>
                </Item>
              ))}
            </div>
          </Section>
        )}
      </main>
      <Footer />
    </HomeLayout>
  );
}
