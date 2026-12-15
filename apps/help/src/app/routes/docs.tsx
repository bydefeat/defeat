import { Card, CardDescription, CardHeader, CardTitle } from "@defeat/ui/components/card";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import { DocsBody, DocsDescription, DocsPage, DocsTitle, MarkdownCopyButton, ViewOptionsPopover } from "fumadocs-ui/layouts/spacious/page";
import { use } from "react";
import { Link } from "react-router";
import { Feedback } from "~/components/feedback";
import { useMDXComponents } from "~/components/mdx";
import { site } from "~/config/site";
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
    markdownUrl: `/llms.mdx${page.url}.md`,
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
              <Link
                prefetch="intent"
                key={p.url}
                to={p.url}
                className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
              >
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

function Content({ path, overview, markdownUrl }: { path: string; overview: OverviewGroup[]; markdownUrl: string }) {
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
      </div>
      <DocsBody>
        <Mdx components={useMDXComponents()} />
        {overview.length > 0 && <Overview groups={overview} />}
        <Feedback path={path} />
      </DocsBody>
    </DocsPage>
  );
}

export default function Page({ loaderData }: Route.ComponentProps) {
  const { pageTree, path, overview, products, markdownUrl } = useFumadocsLoader(loaderData);
  return (
    <DocsLayout {...baseOptions()} tree={pageTree} tabs={{ transform: (tab) => (products.includes(tab.url) ? tab : null) }}>
      <Content path={path} overview={overview} markdownUrl={markdownUrl} />
    </DocsLayout>
  );
}
