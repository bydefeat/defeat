import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@defeat/ui/components/breadcrumb";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowIcon, ThumbIcon } from "~/components/icons";
import { articles, type Entry, FOCUS, groupTitle } from "~/lib/help";

export function Crumbs({ page }: { page: Entry }) {
  const g = page.group;
  return (
    <Breadcrumb>
      <BreadcrumbList className="text-white/45">
        <BreadcrumbItem>
          <BreadcrumbLink asChild className="hover:text-white">
            <Link to="/">Trợ giúp</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {g.slug && g.slug !== page.slug && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild className="hover:text-white">
                <Link to={"/" + g.slug}>{groupTitle(g)}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </>
        )}
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage className="text-white/80">{page.title}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/** Article list shown under a category's index page. */
export function CategoryList({ page }: { page: Entry }) {
  const list = articles(page.group);
  if (page.slug !== page.group.slug || !list.length) return null;
  return (
    <ul className="mt-10 grid gap-3 sm:grid-cols-2">
      {list.map((p) => (
        <li key={p.slug}>
          <Link to={"/" + p.slug} className={`${FOCUS} group block h-full rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/10 transition-colors hover:bg-white/[0.06] motion-reduce:transition-none`}>
            <span className="font-medium text-white">{p.title}</span>
            {p.description && <span className="mt-1 block text-sm text-white/50">{p.description}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Table of contents built from the rendered article's h2/h3 (ids come from mdx.tsx). */
export function Toc({ pathname }: { pathname: string }) {
  const [items, setItems] = useState<{ id: string; text: string; sub: boolean }[]>([]);
  const [active, setActive] = useState("");
  useEffect(() => {
    const hs = [...document.querySelectorAll<HTMLElement>("#article h2[id], #article h3[id]")];
    setItems(hs.map((h) => ({ id: h.id, text: h.textContent ?? "", sub: h.tagName === "H3" })));
    setActive(hs[0]?.id ?? "");
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [pathname]);
  if (items.length < 2) return null;
  return (
    <nav aria-labelledby="toc-title" className="text-sm">
      <p id="toc-title" className="text-[11px] font-semibold tracking-wider text-white/40 uppercase">
        Trong bài này
      </p>
      <ul className="mt-3 space-y-0.5 border-l border-white/10">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              aria-current={active === it.id ? "location" : undefined}
              className={`${FOCUS} -ml-px block border-l py-1 transition-colors motion-reduce:transition-none ${it.sub ? "pl-6" : "pl-3"} ${active === it.id ? "border-white text-white" : "border-transparent text-white/45 hover:text-white"}`}
            >
              {it.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** UI only: the answer is not sent anywhere yet. */
export function Feedback() {
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const btn = `${FOCUS} inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm ring-1 transition-colors motion-reduce:transition-none`;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white/[0.03] px-5 py-4 ring-1 ring-white/10">
      <p id="feedback-q" className="mr-auto text-sm font-medium text-white">
        Bài viết này có hữu ích không?
      </p>
      <div role="group" aria-labelledby="feedback-q" className="flex gap-2">
        {(["yes", "no"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={answer === v}
            disabled={answer !== null}
            onClick={() => setAnswer(v)}
            className={`${btn} ${answer === v ? "bg-white text-black ring-white" : "text-white/70 ring-white/12 enabled:hover:bg-white/[0.08] enabled:hover:text-white disabled:opacity-40"}`}
          >
            <ThumbIcon className={`size-4 ${v === "no" ? "rotate-180" : ""}`} />
            {v === "yes" ? "Có" : "Không"}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="w-full text-sm text-white/55 empty:hidden">
        {answer === "yes" && "Cảm ơn bạn đã phản hồi."}
        {answer === "no" && "Cảm ơn bạn. Nếu cần thêm trợ giúp, hãy liên hệ DEFEAT."}
      </p>
    </div>
  );
}

export function PrevNext({ pages, page }: { pages: Entry[]; page: Entry }) {
  const i = pages.findIndex((p) => p.slug === page.slug);
  const links = [
    { p: pages[i - 1], label: "Bài trước", next: false },
    { p: pages[i + 1], label: "Bài tiếp theo", next: true },
  ];
  return (
    <nav aria-label="Bài trước và bài tiếp theo" className="grid gap-3 sm:grid-cols-2">
      {links.map(({ p, label, next }) =>
        p ? (
          <Link
            key={label}
            to={"/" + p.slug}
            className={`${FOCUS} group rounded-2xl p-5 ring-1 ring-white/10 transition-colors hover:bg-white/[0.04] motion-reduce:transition-none ${next ? "text-right sm:col-start-2" : ""}`}
          >
            <span className={`flex items-center gap-1.5 text-xs text-white/40 ${next ? "justify-end" : ""}`}>
              {!next && <ArrowIcon className="size-3.5 rotate-180" />}
              {label}
              {next && <ArrowIcon className="size-3.5" />}
            </span>
            <span className="mt-1 block font-medium text-white/85 group-hover:text-white">{p.title}</span>
          </Link>
        ) : null,
      )}
    </nav>
  );
}
