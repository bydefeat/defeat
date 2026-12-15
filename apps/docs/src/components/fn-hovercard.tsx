import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router";
import { ArgInfo } from "~/components/arg-info";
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

type Hit = { fn: Fn; pkg: string; slug: string; sig: string; rect: DOMRect; arg?: number };

const CALL = /\$[!#]{0,2}([A-Za-z_]\w*)\[/y;

// Which call and argument the text offset sits in, read the way the parser nests brackets.
export function enclosing(text: string, offset: number) {
  const stack: ({ slug: string; idx: number; at: number } | null)[] = [];
  for (let i = 0; i < offset; i++) {
    const c = text[i];
    if (c === "\\") i++;
    else if (c === "$") {
      CALL.lastIndex = i;
      const m = CALL.exec(text);
      if (m && CALL.lastIndex <= offset) {
        stack.push({ slug: m[1].toLowerCase(), idx: 0, at: i });
        i = CALL.lastIndex - 1;
      }
    } else if (c === "[") stack.push(null);
    else if (c === "]") stack.pop();
    else if (c === ";" && stack.at(-1)) stack.at(-1)!.idx++;
  }
  return stack.at(-1) ?? undefined;
}

function argAt(x: number, y: number) {
  const pos = document.caretPositionFromPoint?.(x, y);
  const node = pos ? pos.offsetNode : document.caretRangeFromPoint?.(x, y)?.startContainer;
  const caret = pos ? pos.offset : (document.caretRangeFromPoint?.(x, y)?.startOffset ?? 0);
  const code = node?.parentElement?.closest("pre code");
  if (!node || node.nodeType !== Node.TEXT_NODE || !code) return;
  const range = document.createRange();
  const under = (i: number) => {
    if (i < 0 || i >= (node.textContent?.length ?? 0)) return;
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const r = range.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom ? r : undefined;
  };
  const offset = under(caret) ? caret : caret - 1;
  const rect = under(offset);
  if (!rect) return;
  let abs = offset;
  const walk = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n && n !== node; n = walk.nextNode()) abs += n.textContent?.length ?? 0;
  const text = code.textContent ?? "";
  if (/[\s;\[\]]/.test(text[abs])) return;
  const call = enclosing(text, abs);
  return call && { ...call, rect, key: `${call.at}:${call.idx}`, code };
}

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
  const argKey = useRef<string>(undefined);

  useEffect(() => {
    const later = (fn: () => void, ms: number) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(fn, ms);
    };
    let frame = 0;
    const resolve = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-fn-card]")) return clearTimeout(timer.current);
      const token = tokenOf(e.target);
      const arg = token ? undefined : argAt(e.clientX, e.clientY);
      const el = token?.el ?? arg?.code;
      if (el === current.current && arg?.key === argKey.current) return;
      const target = token ?? arg;
      current.current = el;
      argKey.current = arg?.key;
      const candidates = target && owners.get(target.slug);
      if (!target || !candidates) return later(() => setHit(undefined), 150);
      const owner = candidates.includes(pkg) ? pkg : candidates[0];
      const rect = token ? token.el.getBoundingClientRect() : arg!.rect;
      later(() => {
        void load(owner, target.slug, rect).then((h) => {
          if (!h || current.current !== el || argKey.current !== arg?.key) return;
          if (arg) {
            const last = h.fn.args.length - 1;
            const index = h.fn.args[last]?.rest ? Math.min(arg.idx, last) : arg.idx;
            if (!h.fn.args[index]) return setHit(undefined);
            h.arg = index;
          }
          setHit(h);
        });
      }, 250);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => resolve(e));
    };
    const hide = () => {
      current.current = undefined;
      argKey.current = undefined;
      clearTimeout(timer.current);
      setHit(undefined);
    };
    document.addEventListener("pointermove", move);
    addEventListener("scroll", hide, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      removeEventListener("scroll", hide);
      cancelAnimationFrame(frame);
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
      {hit.arg === undefined ? (
        <>
          <div className="ds-sig overflow-x-auto text-[0.8125rem] [&_pre]:bg-transparent!" dangerouslySetInnerHTML={{ __html: hit.sig }} />
          {hit.fn.description && <p className="line-clamp-4 text-fd-muted-foreground">{hit.fn.description.replaceAll("`", "")}</p>}
        </>
      ) : (
        <>
          <div className="text-xs text-fd-muted-foreground">
            {hit.fn.name} · {t.argument} {hit.arg + 1}
          </div>
          <ArgInfo arg={hit.fn.args[hit.arg]!} />
        </>
      )}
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
