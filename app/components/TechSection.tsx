import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { TECH, TEXT, type Lang, type TechCat } from '../i18n';

type Tech = (typeof TECH)[number];

const CARD_W = 300;
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e72023]';

export function Logo({ tech, className }: { tech: Tech; className: string }) {
  return (
    <>
      <img src={`/tech/${tech.slug}.svg`} alt="" width={36} height={36} loading="lazy" decoding="async" className={`${className} object-contain ${tech.dark ? 'dark:hidden' : ''}`} />
      {tech.dark && <img src={`/tech/${tech.slug}-dark.svg`} alt="" width={36} height={36} loading="lazy" decoding="async" className={`${className} hidden object-contain dark:block`} />}
    </>
  );
}

export function TechSection({ lang }: { lang: Lang }) {
  const t = TEXT[lang].tech;
  const cats = Object.keys(t.categories) as TechCat[];
  const [active, setActive] = useState<Tech | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0, placed: false });

  useEffect(() => () => cancelAnimationFrame(pos.current.raf), []);

  const place = () => {
    const p = pos.current;
    const card = cardRef.current;
    if (!card) return;
    const h = card.offsetHeight;
    let x = p.x + 24;
    let y = p.y + 24;
    if (x + CARD_W > innerWidth - 16) x = p.x - CARD_W - 24;
    if (y + h > innerHeight - 16) y = innerHeight - h - 16;
    card.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const tick = () => {
    const p = pos.current;
    p.x += (p.tx - p.x) * 0.2;
    p.y += (p.ty - p.y) * 0.2;
    place();
    p.raf = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.3 ? requestAnimationFrame(tick) : 0;
  };

  const track = (x: number, y: number) => {
    const p = pos.current;
    p.tx = x;
    p.ty = y;
    if (!p.placed) {
      p.x = x;
      p.y = y;
      p.placed = true;
      place();
    }
    if (!p.raf) p.raf = requestAnimationFrame(tick);
  };

  const leaveTimer = useRef(0);
  const [shown, setShown] = useState<Tech>(TECH[0]);

  const enter = (tech: Tech, e: React.PointerEvent | React.FocusEvent<HTMLAnchorElement>) => {
    clearTimeout(leaveTimer.current);
    setActive(tech);
    setShown(tech);
    if ('clientX' in e) track(e.clientX, e.clientY);
    else {
      const r = e.currentTarget.getBoundingClientRect();
      pos.current.placed = false;
      track(r.left, r.bottom);
    }
  };

  const leave = () => {
    clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => {
      setActive(null);
      pos.current.placed = false;
    }, 60);
  };

  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  return (
    <section aria-labelledby="tech-title" className="mx-auto max-w-7xl overflow-x-clip px-6 py-24">
      <h2 style={{ '--rx': '-48px' } as CSSProperties} id="tech-title" className="reveal-x max-w-3xl text-4xl font-semibold tracking-tight text-balance font-stretch-125% sm:text-5xl">
        {t.title}
      </h2>
      <p style={{ '--rx': '-32px', animationRange: 'entry 15% cover 40%' } as CSSProperties} className="reveal-x mt-4 max-w-xl text-lg text-(--fg)/60">{t.desc}</p>

      <div className="relative mt-14" onPointerMove={(e) => active && track(e.clientX, e.clientY)}>
        {cats.map((c, ci) => (
          <div key={c} className="relative grid items-center gap-4 py-7 md:grid-cols-[13rem_1fr] md:gap-10">
            {ci === 0 && <span aria-hidden className="reveal-line absolute inset-x-0 top-0 h-px bg-(--fg)/10" />}
            <span aria-hidden className="reveal-line absolute inset-x-0 bottom-0 h-px bg-(--fg)/10" />
            <p className="reveal-x text-sm text-(--fg)/50" style={{ '--rx': '-32px' } as CSSProperties}>
              {t.categories[c]}
            </p>
            <ul className="flex flex-wrap items-center gap-x-10 gap-y-6">
              {TECH.filter((x) => x.cat === c).map((tech, j) => (
                <li key={tech.slug} className="reveal-pop" style={{ animationRange: `entry ${10 + j * 6}% cover ${32 + j * 4}%` }}>
                  <a
                    href={tech.url}
                    target="_blank"
                    rel="noreferrer"
                    onPointerEnter={(e) => enter(tech, e)}
                    onPointerLeave={leave}
                    onFocus={(e) => enter(tech, e)}
                    onBlur={leave}
                    aria-label={tech.name}
                    className={`block rounded-md transition duration-300 ${
                      !active ? '' : active.slug === tech.slug ? 'scale-110' : 'opacity-35 grayscale-[60%]'
                    } ${FOCUS}`}
                  >
                    <Logo tech={tech} className="size-10 sm:size-11" />
                    <span className="sr-only">{t.items[tech.slug]}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div
        ref={cardRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-40 hidden transition-opacity duration-200 md:block ${active ? 'opacity-100' : 'opacity-0'}`}
        style={{ width: CARD_W }}
      >
        <div className={`overflow-hidden rounded-2xl bg-(--island) shadow-[0_0_0_1px_var(--edge),0_24px_60px_-20px_rgb(0_0_0/0.6)] transition-transform duration-300 ease-out ${active ? 'scale-100' : 'scale-95'}`}>
          <div className="relative aspect-[1.91/1]" style={{ background: `color-mix(in srgb, ${shown.color} 22%, var(--island))` }}>
            {shown.cover ? (
              <img key={shown.slug} src={`/tech/covers/${shown.slug}.jpg`} alt="" width={640} height={335} decoding="async" className="absolute inset-0 size-full object-cover" />
            ) : (
              <div key={shown.slug} className="absolute inset-0 grid place-items-center">
                <Logo tech={shown} className="size-16" />
              </div>
            )}
          </div>
          <div className="p-4">
            <p className="font-semibold">{shown.name}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-(--fg)/70">{t.items[shown.slug]}</p>
            <p className="mt-3 flex items-center gap-1 text-xs text-(--fg)/45">
              {new URL(shown.url).hostname.replace(/^www\./, '')}
              <ArrowUpRightIcon weight="bold" className="size-3" />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
