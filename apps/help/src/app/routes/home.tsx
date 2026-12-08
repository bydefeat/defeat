import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@defeat/ui/components/card";
import { Kbd } from "@defeat/ui/components/kbd";
import type { Folder } from "fumadocs-core/page-tree";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { SearchIcon } from "lucide-react";
import { Link } from "react-router";
import { links, site } from "~/config/site";
import { baseOptions } from "~/lib/layout.shared";
import { folderUrl, text } from "~/lib/overview";
import { source } from "~/lib/source";
import type { Route } from "./+types/home";

const KINDS = [
  ["product", "Sản phẩm"],
  ["service", "Dịch vụ"],
  ["general", "Chủ đề chung"],
] as const;

export async function loader() {
  const pages = source.getPages();
  const kind = Object.fromEntries(pages.filter((p) => p.slugs.length === 1).map((p) => [p.url, p.data.kind ?? "general"]));
  const count = (url: string) => pages.filter((p) => p.url.startsWith(`${url}/`)).length;
  const spaceName = (url: string) => source.getPageTree().children.find((n) => n.type === "folder" && folderUrl(n) === url)?.name;
  return {
    tree: await source.serializePageTree(source.getPageTree()),
    kind,
    counts: Object.fromEntries(Object.keys(kind).map((url) => [url, count(url)])),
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
      className="h-12 w-full max-w-xl justify-start gap-3 rounded-full px-5 text-fd-muted-foreground"
    >
      <SearchIcon className="size-4" />
      <span className="flex-1 text-left">Tìm bài viết, ví dụ: cài đặt</span>
      <Kbd>⌘ K</Kbd>
    </Button>
  );
}

function SpaceCard({ folder, count }: { folder: Folder; count: number }) {
  return (
    <Link to={folderUrl(folder) ?? "/"} className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-fd-ring">
      <Card className="h-full transition-colors hover:bg-fd-accent">
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-fd-secondary p-1.5 text-fd-muted-foreground [&_svg]:size-4.5">
              {folder.icon}
            </span>
            <CardTitle className="text-base">{folder.name}</CardTitle>
          </div>
          {folder.description && <CardDescription className="mt-2 line-clamp-2">{folder.description}</CardDescription>}
          <Badge variant="secondary" className="mt-3 w-fit">
            {count} bài viết
          </Badge>
        </CardHeader>
      </Card>
    </Link>
  );
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { tree, kind, counts, popular } = useFumadocsLoader(loaderData);
  const folders = tree.children.filter((n): n is Folder => n.type === "folder");
  return (
    <HomeLayout {...baseOptions()}>
      <main className="mx-auto w-full max-w-(--fd-layout-width) px-4 pb-24 md:px-6">
        <section className="flex flex-col items-center gap-5 py-20 text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">{site.title}</h1>
          <p className="max-w-2xl text-fd-muted-foreground">{site.description}</p>
          <SearchButton />
        </section>

        {KINDS.map(([k, label]) => {
          const list = folders.filter((f) => kind[folderUrl(f) ?? ""] === k);
          if (!list.length) return null;
          return (
            <section key={k} className="mt-12">
              <h2 className="mb-4 text-lg font-semibold">{label}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((f) => (
                  <SpaceCard key={folderUrl(f)} folder={f} count={counts[folderUrl(f) ?? ""] ?? 0} />
                ))}
              </div>
            </section>
          );
        })}

        {popular.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-lg font-semibold">Bài viết phổ biến</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {popular.map((p) => (
                <Link key={p.url} to={p.url} className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-fd-ring">
                  <Card size="sm" className="h-full transition-colors hover:bg-fd-accent">
                    <CardHeader>
                      <span className="text-xs text-fd-muted-foreground">{p.space}</span>
                      <CardTitle>{p.title}</CardTitle>
                      {p.description && <CardDescription>{p.description}</CardDescription>}
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        <Card className="mt-16">
          <CardHeader className="sm:flex sm:items-center sm:justify-between">
            <div>
              <CardTitle>Cần người hỗ trợ trực tiếp?</CardTitle>
              <CardDescription>Nhắn DEFEAT qua Zalo, Telegram hoặc email.</CardDescription>
            </div>
            <Button asChild className="mt-3 sm:mt-0">
              <a href={links.contact}>Liên hệ hỗ trợ</a>
            </Button>
          </CardHeader>
        </Card>
      </main>
    </HomeLayout>
  );
}
