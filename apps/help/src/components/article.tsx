import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@defeat/ui/components/breadcrumb";
import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { Popover, PopoverContent, PopoverTrigger } from "@defeat/ui/components/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@defeat/ui/components/tooltip";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { SupportCta } from "~/components/chrome";
import { ArrowIcon, ChevronIcon, ListIcon, PanelIcon, ThumbIcon } from "~/components/icons";
import { Sidebar } from "~/components/sidebar";
import type { Article, Space } from "~/lib/help";

const crumb = "text-white/45 hover:text-white";

export function Crumbs({ space, article }: { space: Space; article?: Article }) {
  return (
    <Breadcrumb>
      <BreadcrumbList className="text-white/45">
        <BreadcrumbItem>
          <BreadcrumbLink asChild className={crumb}>
            <Link to="/">Trợ giúp</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          {article ? (
            <BreadcrumbLink asChild className={crumb}>
              <Link to={"/" + space.slug}>{space.title}</Link>
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage className="text-white/80">{space.title}</BreadcrumbPage>
          )}
        </BreadcrumbItem>
        {article && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild className={crumb}>
                <Link to={`/${space.slug}#${space.sections.find((s) => s.title === article.section)?.slug}`}>{article.section}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-white/80">{article.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

type TocItem = { id: string; text: string; sub: boolean };

function useToc(key: string) {
  const [items, setItems] = useState<TocItem[]>([]);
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
  }, [key]);
  return { items, active };
}

function TocList({ items, active, onNavigate }: { items: TocItem[]; active: string; onNavigate?: () => void }) {
  return (
    <ul className="space-y-0.5 border-l border-white/10">
      {items.map((it) => (
        <li key={it.id}>
          <a
            href={`#${it.id}`}
            onClick={onNavigate}
            aria-current={active === it.id ? "location" : undefined}
            className={`-ml-px block border-l py-1 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white/50 motion-reduce:transition-none ${it.sub ? "pl-6" : "pl-3"} ${active === it.id ? "border-white text-white" : "border-transparent text-white/45 hover:text-white"}`}
          >
            {it.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

function MobileToc({ items, active }: { items: TocItem[]; active: string }) {
  const [open, setOpen] = useState(false);
  if (items.length < 2) return null;
  return (
    <div className="sticky top-16 z-20 -mx-5 border-b border-white/10 bg-black/80 px-5 py-2 backdrop-blur-xl sm:-mx-8 sm:px-8 xl:hidden">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" className="h-8 w-full justify-start gap-2 px-1 text-white/60 hover:text-white">
            <ListIcon />
            <span className="shrink-0">Trong trang này</span>
            <ChevronIcon className="text-white/30" />
            <span className="truncate text-white">{items.find((i) => i.id === active)?.text}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="dark max-h-[60vh] w-[min(36rem,calc(100vw-2.5rem))] overflow-y-auto bg-[#0b0b0b] text-white ring-1 ring-white/12"
        >
          <TocList items={items} active={active} onNavigate={() => setOpen(false)} />
        </PopoverContent>
      </Popover>
    </div>
  );
}

function Feedback() {
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  return (
    <Card className="flex-row flex-wrap items-center gap-3 rounded-2xl bg-white/[0.03] px-5 py-4 ring-white/10">
      <p id="feedback-q" className="mr-auto text-sm font-medium text-white">
        Bài viết này có hữu ích không?
      </p>
      <div role="group" aria-labelledby="feedback-q" className="flex gap-2">
        {(["yes", "no"] as const).map((v) => (
          <Button
            key={v}
            variant={answer === v ? "brand" : "brand-outline"}
            aria-pressed={answer === v}
            disabled={answer !== null && answer !== v}
            onClick={() => setAnswer(v)}
            className="h-9 px-4"
          >
            <ThumbIcon className={v === "no" ? "rotate-180" : ""} />
            {v === "yes" ? "Có" : "Không"}
          </Button>
        ))}
      </div>
      <p aria-live="polite" className="w-full text-sm text-white/55 empty:hidden">
        {answer === "yes" && "Cảm ơn bạn đã phản hồi."}
        {answer === "no" && "Cảm ơn bạn. Nếu cần thêm trợ giúp, hãy liên hệ DEFEAT."}
      </p>
    </Card>
  );
}

function PrevNext({ article }: { article: Article }) {
  const list = article.space.articles;
  const i = list.findIndex((a) => a.slug === article.slug);
  const links = [
    { a: list[i - 1], label: "Trước", next: false },
    { a: list[i + 1], label: "Sau", next: true },
  ];
  return (
    <nav aria-label="Bài trước và bài sau" className="grid gap-3 sm:grid-cols-2">
      {links.map(({ a, label, next }) =>
        a ? (
          <Link
            key={label}
            to={"/" + a.slug}
            className={`group rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${next ? "sm:col-start-2" : ""}`}
          >
            <Card
              className={`h-full gap-1 rounded-2xl bg-transparent px-5 py-4 ring-white/10 transition-colors group-hover:bg-white/[0.04] motion-reduce:transition-none ${next ? "text-right" : ""}`}
            >
              <span className={`flex items-center gap-1.5 text-xs text-white/40 ${next ? "justify-end" : ""}`}>
                {!next && <ArrowIcon className="size-3.5 rotate-180" />}
                {label}
                {next && <ArrowIcon className="size-3.5" />}
              </span>
              <span className="font-medium text-white/85 group-hover:text-white">{a.title}</span>
              <span className="text-xs text-white/35">{a.section}</span>
            </Card>
          </Link>
        ) : null,
      )}
    </nav>
  );
}

const KEY = "help:sidebar-collapsed";

export function DocsPage({ spaces, article, children }: { spaces: Space[]; article: Article; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const toc = useToc(article.slug);
  useEffect(() => setCollapsed(localStorage.getItem(KEY) === "1"), []);
  const collapse = (v: boolean) => {
    setCollapsed(v);
    localStorage.setItem(KEY, v ? "1" : "0");
  };

  return (
    <div className="flex">
      <aside
        aria-label="Thanh bên"
        inert={collapsed}
        className={`sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 overflow-hidden border-r border-white/10 transition-[width,border-color] duration-300 motion-reduce:transition-none lg:block ${collapsed ? "w-0 border-transparent" : "w-72"}`}
      >
        <div
          className={`h-full w-72 transition-transform duration-300 motion-reduce:transition-none ${collapsed ? "-translate-x-full" : ""}`}
        >
          <Sidebar spaces={spaces} space={article.space} onCollapse={() => collapse(true)} />
        </div>
      </aside>
      {collapsed && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="brand-outline"
              size="icon-lg"
              aria-label="Mở thanh bên"
              onClick={() => collapse(false)}
              className="fixed top-20 left-4 z-20 hidden lg:inline-flex"
            >
              <PanelIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Mở thanh bên</TooltipContent>
        </Tooltip>
      )}
      <div className="min-w-0 flex-1">
        <div className="mx-auto flex max-w-6xl gap-12 px-5 sm:px-8 lg:px-12">
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 pb-10 outline-none">
            <MobileToc {...toc} />
            <div className="mx-auto max-w-3xl pt-8 lg:pt-10">
              <Crumbs space={article.space} article={article} />
              <h1 className="mt-6 text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">{article.title}</h1>
              {article.description && <p className="mt-3 text-lg leading-relaxed text-pretty text-white/55">{article.description}</p>}
              <article id="article" className="mt-8 border-t border-white/10 pt-2">
                {children}
              </article>
              <div className="mt-14 space-y-6">
                <Feedback key={article.slug} />
                <PrevNext article={article} />
                <SupportCta />
              </div>
            </div>
          </main>
          <aside aria-labelledby={toc.items.length > 1 ? "toc-title" : undefined} className="hidden w-56 shrink-0 xl:block">
            <div className="sticky top-16 py-10">
              {toc.items.length > 1 && (
                <>
                  <p id="toc-title" className="mb-3 text-sm font-medium text-white">
                    Trong trang này
                  </p>
                  <TocList {...toc} />
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
