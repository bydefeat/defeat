import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router";
import { functionChunk, NAV, pageSlug } from "~/components/shell";
import { dsHighlighter } from "~/lib/highlighter";
import { chunk, T, type Fn } from "~/lib/reference";

const TOKEN = /^\$[!#]{0,2}([A-Za-z_][A-Za-z0-9_]*)/;

const owners = new Map<string, string[]>();
for (const [pkg, tabs] of Object.entries(NAV))
  for (const name of tabs.functions ?? [])
    if (!name.startsWith("---")) owners.set(pageSlug(name), [...(owners.get(pageSlug(name)) ?? []), pkg]);

const argLabel = (a: Fn["args"][number]) =>
  `${a.rest ? "..." : ""}${a.values?.length ? a.values.join("|") : a.kind}${a.optional ? "?" : ""}`;
const signature = (fn: Fn) => (fn.args.length ? `${fn.name}[${fn.args.map(argLabel).join(";")}]` : fn.name);

type Hit = { fn: Fn; pkg: string; slug: string; sig: string; rect: DOMRect };

function tokenOf(target: EventTarget | null) {
  if (!(target instanceof Element) || target.closest("[data-fn-card]")) return;
  const el = target.closest("code span, code");
  if (!el || el.closest("a")) return;
  const text = el.textContent?.trim() ?? "";
  if (el.tagName === "SPAN" && !/^\$[!#]{0,2}[A-Za-z_]\w*$/.test(text)) return;
  const m = TOKEN.exec(text);
  return m && { el, slug: m[1].toLowerCase() };
}

async function load(pkg: string, slug: string, rect: DOMRect): Promise<Hit | undefined> {
  const group = functionChunk(pkg, slug);
  if (group === undefined) return;
  const fn = (await chunk<Record<string, Fn>>(`${pkg}/functions/${group}`))?.[slug];
  if (!fn) return;
  const h = await dsHighlighter();
  const sig = h.codeToHtml(signature(fn), {
    lang: "defeatscript",
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  });
  return { fn, pkg, slug, sig, rect };
}

export function FnHovercard() {
  const pkg = useLocation().pathname.split("/")[1] ?? "";
  const [hit, setHit] = useState<Hit>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const current = useRef<Element>(undefined);

  useEffect(() => {
    const later = (fn: () => void, ms: number) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(fn, ms);
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (e.target instanceof Element && e.target.closest("[data-fn-card]")) return clearTimeout(timer.current);
      const token = tokenOf(e.target);
      if (!token) {
        current.current = undefined;
        return later(() => setHit(undefined), 150);
      }
      if (token.el === current.current) return;
      current.current = token.el;
      const candidates = owners.get(token.slug);
      if (!candidates) return later(() => setHit(undefined), 150);
      const owner = candidates.includes(pkg) ? pkg : candidates[0];
      later(() => {
        void load(owner, token.slug, token.el.getBoundingClientRect()).then((h) => {
          if (current.current === token.el) setHit(h);
        });
      }, 250);
    };
    const hide = () => {
      current.current = undefined;
      clearTimeout(timer.current);
      setHit(undefined);
    };
    document.addEventListener("pointerover", over);
    addEventListener("scroll", hide, { passive: true });
    return () => {
      document.removeEventListener("pointerover", over);
      removeEventListener("scroll", hide);
      clearTimeout(timer.current);
    };
  }, [pkg]);

  if (!hit) return null;
  const t = T;
  const width = Math.min(384, innerWidth - 16);
  const left = Math.max(8, Math.min(hit.rect.left, innerWidth - width - 8));
  const below = hit.rect.bottom + 8;
  const style = below + 220 < innerHeight ? { top: below } : { bottom: innerHeight - hit.rect.top + 8 };
  return createPortal(
    <div
      data-fn-card
      role="tooltip"
      style={{ left, width, ...style }}
      className="fixed z-50 flex flex-col gap-2.5 rounded-xl border bg-fd-popover p-3.5 text-sm text-fd-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95"
    >
      <div className="ds-sig overflow-x-auto text-[0.8125rem] [&_pre]:bg-transparent!" dangerouslySetInnerHTML={{ __html: hit.sig }} />
      {hit.fn.description && <p className="line-clamp-4 text-fd-muted-foreground">{hit.fn.description.replaceAll("`", "")}</p>}
      <div className="flex items-center gap-2 border-t pt-2.5 text-xs text-fd-muted-foreground">
        <span>
          Tier: {hit.fn.tier ?? "safe"} · {t.module}: {hit.fn.moduleTitle ?? hit.fn.module}
        </span>
        <Link prefetch="intent" to={`/${hit.pkg}/functions/${hit.slug}`} className="ms-auto font-medium text-fd-foreground hover:underline">
          {t.function} ↗
        </Link>
      </div>
    </div>,
    document.body,
  );
}
