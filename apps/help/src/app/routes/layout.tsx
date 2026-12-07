import { readGroups } from "@defeat/docs-kit/content";
import { pageMeta } from "@defeat/docs-kit/docs-layout";
import { MDXProvider } from "@defeat/docs-kit/mdx";
import { Outlet, useLocation } from "react-router";
import { CategoryList, Crumbs, Feedback, PrevNext, Toc } from "~/components/article";
import { Footer, Header, SideNav, SupportCta } from "~/components/chrome";
import { Home } from "~/components/home";
import { mdxComponents } from "~/components/mdx";
import { site } from "~/config/site";
import { entries } from "~/lib/help";
import type { Route } from "./+types/layout";

export const loader = () => readGroups();

export const meta = ({ loaderData, location }: Route.MetaArgs) => pageMeta(site, loaderData, location.pathname);

export default function Layout({ loaderData: groups }: Route.ComponentProps) {
  const { pathname } = useLocation();
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  const pages = entries(groups);
  const page = pages.find((p) => p.slug === slug);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-50 rounded-md bg-white px-3 py-2 text-sm font-medium text-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Bỏ qua đến nội dung
      </a>
      <Header groups={groups} pages={pages} home={!page} />
      <div className="flex-1">
        {!page ? (
          <Home groups={groups} pages={pages} />
        ) : (
          <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_12rem]">
            <aside className="hidden lg:block">
              <div className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto py-10 pr-2">
                <SideNav groups={groups} />
              </div>
            </aside>
            <main id="main" tabIndex={-1} className="min-w-0 py-10 outline-none">
              <div className="mx-auto max-w-3xl">
                <Crumbs page={page} />
                <article id="article" className="mt-6">
                  <MDXProvider components={mdxComponents}>
                    <Outlet />
                  </MDXProvider>
                </article>
                <CategoryList page={page} />
                <div className="mt-14 space-y-6">
                  <Feedback key={pathname} />
                  <PrevNext pages={pages} page={page} />
                  <SupportCta />
                </div>
              </div>
            </main>
            <aside className="hidden xl:block">
              <div className="sticky top-16 py-10">
                <Toc pathname={pathname} />
              </div>
            </aside>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
