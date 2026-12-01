import { useEffect, useState } from 'react';

export function Toc({ label, deps }: { label: string; deps: unknown }) {
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  const [active, setActive] = useState('');

  useEffect(() => {
    const hs = [...document.querySelectorAll<HTMLElement>('[data-prose] h2[data-toc]')];
    setItems(hs.map((h) => ({ id: h.id, text: h.textContent ?? '' })));
    const io = new IntersectionObserver(
      (es) => {
        const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: '0px 0px -65% 0px' },
    );
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [deps]);

  if (!items.length) return null;
  return (
    <nav aria-label={label} className="hidden lg:block">
      <p className="text-sm font-semibold">{label}</p>
      <ol className="mt-3 grid gap-0.5 border-l border-(--edge)">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className={`-ml-px block border-l-2 py-1.5 pl-4 text-[13px] transition-colors ${active === i.id ? 'border-[#e72023] font-medium text-(--fg)' : 'border-transparent text-(--fg)/50 hover:text-(--fg)'}`}
            >
              {i.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
