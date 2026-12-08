import { Button } from "@defeat/ui/components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@defeat/ui/components/card";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { use } from "react";
import { Link } from "react-router";
import { useMDXComponents } from "~/components/mdx";
import { links, site } from "~/config/site";
import { baseOptions } from "~/lib/layout.shared";
import { groupFolder, type OverviewGroup } from "~/lib/overview";
import { docs, source } from "~/lib/source";
import type { Route } from "./+types/docs";

export async function loader({ params }: Route.LoaderArgs) {
  const slugs = params["*"].split("/").filter(Boolean);
  const page = source.getPage(slugs);
  if (!page) throw new Response("Not found", { status: 404 });

  let overview: OverviewGroup[] = [];
  if (slugs.length === 1) {
    const folder = source
      .getPageTree()
      .children.find(
        (n) => n.type === "folder" && (n.index?.url === page.url || n.children.some((c) => c.type === "page" && c.url === page.url)),
      );
    if (folder?.type === "folder")
      overview = groupFolder(folder, (url) => source.getPages().find((p) => p.url === url)?.data.description, page.url);
  }

  return {
    path: page.path,
    title: page.data.title,
    description: page.data.description,
    overview,
    products: source
      .getPages()
      .filter((p) => p.slugs.length === 1 && p.data.kind === "product")
      .map((p) => p.url),
    pageTree: await source.serializePageTree(source.getPageTree()),
  };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: site.name }];
  return [{ title: `${loaderData.title} | ${site.name}` }, { name: "description", content: loaderData.description }];
}

function Overview({ groups }: { groups: OverviewGroup[] }) {
  return (
    <div className="not-prose mt-2 flex flex-col gap-10">
      {groups.map((g) => (
        <section key={g.title}>
          {g.title && <h2 className="mb-3 text-lg font-semibold">{g.title}</h2>}
          <div className="grid gap-3 sm:grid-cols-2">
            {g.pages.map((p) => (
              <Link key={p.url} to={p.url} className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-fd-ring">
                <Card size="sm" className="h-full transition-colors hover:bg-fd-accent">
                  <CardHeader>
                    <CardTitle>{p.name}</CardTitle>
                    {p.description && <CardDescription>{p.description}</CardDescription>}
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Support() {
  return (
    <Card className="not-prose mt-12">
      <CardHeader className="sm:flex sm:items-center sm:justify-between">
        <div>
          <CardTitle>Chưa tìm thấy câu trả lời?</CardTitle>
          <CardDescription>Đội ngũ DEFEAT phản hồi qua Zalo, Telegram hoặc email.</CardDescription>
        </div>
        <Button asChild className="mt-3 sm:mt-0">
          <a href={links.contact}>Liên hệ hỗ trợ</a>
        </Button>
      </CardHeader>
    </Card>
  );
}

function Content({ path, overview }: { path: string; overview: OverviewGroup[] }) {
  const page = docs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);
  const { toc } = use(page.load());
  const Mdx = page.body;
  return (
    <DocsPage toc={toc}>
      <DocsTitle>{page.title}</DocsTitle>
      <DocsDescription>{page.description}</DocsDescription>
      <DocsBody>
        <Mdx components={useMDXComponents()} />
        {overview.length > 0 && <Overview groups={overview} />}
        <Support />
      </DocsBody>
    </DocsPage>
  );
}

export default function Page({ loaderData }: Route.ComponentProps) {
  const { pageTree, path, overview, products } = useFumadocsLoader(loaderData);
  return (
    <DocsLayout {...baseOptions()} tree={pageTree} tabs={{ transform: (tab) => (products.includes(tab.url) ? tab : null) }}>
      <Content path={path} overview={overview} />
    </DocsLayout>
  );
}
