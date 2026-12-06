import type { MDXComponents } from "mdx/types";
import { data, Link, NavLink } from "react-router";
import { findPage, type Page, type Site } from "./content";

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
  code: (p) => <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm" {...p} />,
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

function Nav({ pages, onNavigate }: { pages: Page[]; onNavigate?: () => void }) {
  return (
    <ul className="space-y-1 text-sm">
      {pages.map((p) => (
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
  );
}

export function DocsPage({ site, pages, slug }: { site: Site; pages: Page[]; slug: string }) {
  const page = findPage(pages, slug);
  if (!page) throw data("Not found", { status: 404 });
  const { Content } = page;
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-6">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <img src="/defeat-logo.svg" alt="" width={20} height={20} className="size-5" />
            {site.name}
          </Link>
          <a href="https://defeat.vn" className="ml-auto text-sm text-muted-foreground hover:text-foreground">
            defeat.vn
          </a>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl gap-10 px-6">
        <aside className="hidden w-56 shrink-0 py-8 md:block">
          <div className="sticky top-22">
            <Nav pages={pages} />
          </div>
        </aside>
        <main className="min-w-0 flex-1 py-8">
          <details className="mb-6 rounded-lg border md:hidden">
            <summary className="cursor-pointer px-3 py-2 text-sm font-medium">Mục lục</summary>
            <div className="p-2">
              <Nav pages={pages} />
            </div>
          </details>
          <article className="max-w-3xl">
            <Content components={components} />
          </article>
        </main>
      </div>
    </div>
  );
}
