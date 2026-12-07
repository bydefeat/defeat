import type { Group } from "@defeat/docs-kit/content";
import { Link } from "react-router";
import { SupportCta } from "~/components/chrome";
import { ArrowIcon } from "~/components/icons";
import { Search } from "~/components/search";
import { articles, type Entry, FOCUS, groupTitle } from "~/lib/help";

export function Home({ groups, pages }: { groups: Group[]; pages: Entry[] }) {
  const intro = groups.flatMap((g) => g.pages).find((p) => p.slug === "");
  const categories = groups.filter((g) => g.slug);
  const popular = pages.filter((p) => p.popular);

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="relative isolate overflow-hidden px-5 pt-20 pb-16 text-center sm:pt-28 sm:pb-24">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_50%_0%,rgb(255_255_255/0.09),transparent_70%)]" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(circle,rgb(255_255_255/0.22)_1px,transparent_1.4px)] [mask-image:radial-gradient(50%_100%_at_50%_0%,#000,transparent)] bg-[size:7px_12px]" />
        <p className="text-xs font-medium tracking-[0.2em] text-white/45 uppercase">Trung tâm trợ giúp DEFEAT</p>
        <h1 className="mx-auto mt-5 max-w-3xl text-[2.2rem] leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
          {intro?.title}
        </h1>
        {intro?.description && <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-pretty text-white/55 sm:text-base">{intro.description}</p>}
        <div className="mx-auto mt-10 max-w-xl">
          <Search pages={pages} large />
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-5 sm:px-8">
        <section aria-labelledby="categories">
          <h2 id="categories" className="text-sm font-medium text-white/45">
            Danh mục
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((g, i) => {
              const list = articles(g);
              return (
                <li key={g.slug}>
                  <Link
                    to={"/" + g.slug}
                    className={`${FOCUS} group flex h-full flex-col rounded-[22px] bg-white/[0.03] p-6 ring-1 ring-white/10 transition-colors hover:bg-white/[0.06] hover:ring-white/20 motion-reduce:transition-none`}
                  >
                    <span aria-hidden className="text-xs text-white/30 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-6 text-lg font-semibold tracking-tight text-white">{groupTitle(g)}</span>
                    <span className="mt-1.5 text-sm leading-relaxed text-white/55">{g.pages.find((p) => p.slug === g.slug)?.description}</span>
                    <span className="mt-6 flex items-center justify-between text-xs text-white/40">
                      {list.length} bài viết
                      <ArrowIcon className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:text-white motion-reduce:transition-none" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {popular.length > 0 && (
          <section aria-labelledby="popular">
            <h2 id="popular" className="text-sm font-medium text-white/45">
              Bài viết phổ biến
            </h2>
            <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {popular.map((p) => (
                <li key={p.slug}>
                  <Link to={"/" + p.slug} className={`${FOCUS} group flex items-center gap-4 py-4 sm:px-2`}>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] text-white/40">{groupTitle(p.group)}</span>
                      <span className="block font-medium text-white/85 group-hover:text-white">{p.title}</span>
                      {p.description && <span className="mt-0.5 block text-sm text-white/45">{p.description}</span>}
                    </span>
                    <ArrowIcon className="size-4 shrink-0 text-white/30 transition-transform group-hover:translate-x-0.5 group-hover:text-white motion-reduce:transition-none" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <SupportCta />
      </div>
    </main>
  );
}
