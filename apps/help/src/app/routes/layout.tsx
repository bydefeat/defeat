import { readGroups } from "@defeat/docs-kit/content";
import { pageMeta } from "@defeat/docs-kit/docs-layout";
import { MDXProvider } from "@defeat/docs-kit/mdx";
import { TooltipProvider } from "@defeat/ui/components/tooltip";
import { useMemo } from "react";
import { Outlet, useLocation } from "react-router";
import { DocsPage } from "~/components/article";
import { Footer, Header } from "~/components/chrome";
import { Home } from "~/components/home";
import { mdxComponents } from "~/components/mdx";
import { SearchProvider } from "~/components/search";
import { SpaceLanding } from "~/components/space";
import { site } from "~/config/site";
import { toSpaces } from "~/lib/help";
import type { Route } from "./+types/layout";

export const loader = () => readGroups();

export const meta = ({ loaderData, location }: Route.MetaArgs) => pageMeta(site, loaderData, location.pathname);

export default function Layout({ loaderData: groups }: Route.ComponentProps) {
  const { pathname } = useLocation();
  const spaces = useMemo(() => toSpaces(groups), [groups]);
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  const space = spaces.find((s) => s.slug === slug.split("/")[0]);
  const article = space?.articles.find((a) => a.slug === slug);
  const intro = groups.find((g) => !g.slug)?.pages.find((p) => !p.slug);
  const content = (
    <MDXProvider components={mdxComponents}>
      <Outlet />
    </MDXProvider>
  );

  return (
    <SearchProvider spaces={spaces}>
      <TooltipProvider>
        <div className="flex min-h-dvh flex-col">
          <a
            href="#main"
            className="sr-only z-50 rounded-md bg-white px-3 py-2 text-sm font-medium text-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Bỏ qua đến nội dung
          </a>
          <Header spaces={spaces} space={space} docs={!!article} />
          <div className="flex-1">
            {article ? (
              <DocsPage spaces={spaces} article={article}>
                {content}
              </DocsPage>
            ) : space ? (
              <SpaceLanding space={space}>{content}</SpaceLanding>
            ) : (
              <Home spaces={spaces} title={intro?.title} description={intro?.description} />
            )}
          </div>
          <Footer />
        </div>
      </TooltipProvider>
    </SearchProvider>
  );
}
