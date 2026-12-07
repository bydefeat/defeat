import { useEffect, useState } from "react";

/** Table of contents built from `[data-prose] h2[data-toc]`. Pass `deps` that change with the content (slug, locale) to rescan. */
export function Toc({ label, deps, className = "" }: { label: string; deps: unknown; className?: string }) {
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const hs = [...document.querySelectorAll<HTMLElement>("[data-prose] h2[data-toc]")];
    setItems(hs.map((h) => ({ id: h.id, text: h.textContent ?? "" })));
    setActive(hs[0]?.id ?? "");
    const io = new IntersectionObserver(
      (es) => {
        const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "0px 0px -65% 0px" },
    );
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [deps]);

  if (!items.length) return null;
  return (
    <nav aria-label={label} className={className}>
      <p className="text-xs font-semibold tracking-wide text-white/40 uppercase">{label}</p>
      <ol className="mt-4 grid border-l border-white/10">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              className={`-ml-px block border-l py-1.5 pl-4 text-[13px] leading-snug outline-none transition-colors focus-visible:text-white ${active === i.id ? "border-white font-medium text-white" : "border-transparent text-white/45 hover:text-white"}`}
            >
              {i.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
