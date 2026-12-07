import { host, URLS } from "@defeat/ui/lib/brand";
import { MDXProvider } from "@mdx-js/react";
import type { MDXComponents } from "mdx/types";
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import type { Group } from "./content";

export type Site = { name: string; description: string; locale: string };

const components: MDXComponents = {
  h1: (p) => <h1 className="text-3xl font-semibold tracking-tight" {...p} />,
  h2: (p) => <h2 className="mt-10 border-b pb-2 text-xl font-semibold tracking-tight" {...p} />,
  h3: (p) => <h3 className="mt-8 text-lg font-semibold" {...p} />,
  p: (p) => <p className="mt-4 leading-7" {...p} />,
  a: (p) => <a className="font-medium underline underline-offset-4" {...p} />,
  ul: (p) => <ul className="mt-4 list-disc space-y-1 pl-6" {...p} />,
  ol: (p) => <ol className="mt-4 list-decimal space-y-1 pl-6" {...p} />,
  blockquote: (p) => <blockquote className="mt-4 border-l-2 pl-4 text-muted-foreground" {...p} />,
  hr: (p) => <hr className="my-8" {...p} />,
  code: (p) => <code className="rounded bg-muted px-1.5 py-0.5 text-sm" {...p} />,
  pre: (p) => <pre className="mt-4 overflow-x-auto rounded-lg bg-muted p-4 text-sm [&_code]:bg-transparent [&_code]:p-0" {...p} />,
  table: (p) => (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-sm" {...p} />
    </div>
  ),
  th: (p) => <th className="border px-3 py-2 text-left font-semibold" {...p} />,
  td: (p) => <td className="border px-3 py-2" {...p} />,
  img: (p) => <img className="mt-4 rounded-lg border" {...p} />,
};

export function pageMeta(site: Site, groups: Group[] | undefined, pathname: string) {
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  const page = groups?.flatMap((g) => g.pages).find((p) => p.slug === slug);
  return [
    { title: page && slug ? `${page.title} | ${site.name}` : site.name },
    { name: "description", content: page?.description ?? site.description },
  ];
}

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();

function Nav({ groups, onNavigate }: { groups: Group[]; onNavigate?: () => void }) {
  const [query, setQuery] = useState("");
  const q = normalize(query.trim());
  const shown = groups
    .map((g) => ({ ...g, pages: g.pages.filter((p) => !q || normalize(`${p.title} ${p.description ?? ""}`).includes(q)) }))
    .filter((g) => g.pages.length);
  return (
    <nav className="text-sm">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Tìm trang"
        aria-label="Tìm trang"
        className="mb-4 h-9 w-full rounded-md border bg-transparent px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {shown.length === 0 && <p className="px-3 text-muted-foreground">Không có trang nào khớp.</p>}
      {shown.map((g) => (
        <div key={g.slug} className="mb-5">
          {g.slug && <p className="mb-1 px-3 font-semibold">{g.title}</p>}
          <ul className="space-y-1">
            {g.pages.map((p) => (
              <li key={p.slug}>
                <NavLink
                  to={"/" + p.slug}
                  end
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `block rounded-md px-3 py-1.5 ${isActive ? "bg-muted font-medium" : "text-muted-foreground hover:text-foreground"}`
                  }
                >
                  {p.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function DocsLayout({ site, groups }: { site: Site; groups: Group[] }) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-6">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <img src="/defeat-logo.svg" alt="" width={20} height={20} className="size-5" />
            {site.name}
          </Link>
          <a href={URLS.main} className="ml-auto text-sm text-muted-foreground hover:text-foreground">
            {host(URLS.main)}
          </a>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl gap-10 px-6">
        <aside className="hidden w-60 shrink-0 py-8 md:block">
          <div className="sticky top-22 max-h-[calc(100dvh-7rem)] overflow-y-auto">
            <Nav groups={groups} />
          </div>
        </aside>
        <main className="min-w-0 flex-1 py-8">
          <details className="mb-6 rounded-lg border md:hidden">
            <summary className="cursor-pointer px-3 py-2 text-sm font-medium">Mục lục</summary>
            <div className="p-2">
              <Nav groups={groups} />
            </div>
          </details>
          <article className="max-w-3xl">
            <MDXProvider components={components}>
              <Outlet />
            </MDXProvider>
          </article>
        </main>
      </div>
    </div>
  );
}
