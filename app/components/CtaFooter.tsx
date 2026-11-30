import { ArrowRightIcon, ArrowUpIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PRODUCTS, SERVICES, TEXT, defeatUrl, type Lang } from '../i18n';
import { ACCENT } from '../ui';
import { GhostFibers } from './GhostFibers';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e72023]';
function Cta({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} aria-labelledby="cta-title" className="reveal-x panel relative overflow-hidden rounded-[28px] [box-shadow:var(--card-shadow)]" style={{ '--rx': '0px' } as CSSProperties}>
      <GhostFibers active={on} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_45%,color-mix(in_srgb,var(--bg)_20%,transparent),color-mix(in_srgb,var(--bg)_88%,transparent))]" />
      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 py-24 text-center sm:py-28">
        <span className="rounded-md bg-(--fg)/[0.05] px-2.5 py-1 font-mono text-[11px] tracking-[0.14em] text-(--fg)/70 uppercase shadow-[inset_0_0_0_1px_var(--edge)]">{t.cta.badge}</span>
        <h2 id="cta-title" className="mt-6 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance font-stretch-125% sm:text-5xl lg:text-[3.4rem]">
          {t.cta.title[0]}
          <br />
          <span className="text-(--fg)/50">{t.cta.title[1]}</span>
        </h2>
        <p className="mt-5 max-w-md text-(--fg)/60">{t.cta.desc}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a href={defeatUrl(lang, '/contact')} className={`group inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition hover:brightness-110 ${ACCENT} ${FOCUS}`}>
            {t.hero.primary}
            <ArrowRightIcon weight="bold" className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <a href={defeatUrl(lang, '/products')} className={`rounded-xl bg-(--island) px-6 py-3 text-sm font-semibold shadow-[0_0_0_1px_var(--edge)] transition-colors hover:bg-(--fg)/[0.06] ${FOCUS}`}>
            {t.hero.secondary}
          </a>
        </div>
      </div>
    </section>
  );
}

function DotMark() {
  const ref = useRef<HTMLDivElement>(null);
  const MASK = 'url(/defeat-text.png) center bottom / contain no-repeat';
  return (
    <div
      ref={ref}
      aria-hidden
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
      }}
      className="group/mark reveal-rise relative mt-14 aspect-[1354/279] w-full"
    >
      <div className="absolute inset-0 [background:radial-gradient(circle,rgb(231_32_35/0.55)_1.3px,transparent_1.6px)_0_0/7px_7px]" style={{ mask: MASK, WebkitMask: MASK }} />
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/mark:opacity-100 [background:radial-gradient(circle,#ff4d52_2.2px,transparent_2.6px)_0_0/7px_7px]"
        style={{ mask: `radial-gradient(180px circle at var(--x) var(--y), #000, transparent 70%), ${MASK}`, WebkitMask: `radial-gradient(180px circle at var(--x) var(--y), #000, transparent 70%), ${MASK}`, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' }}
      />
    </div>
  );
}

export function CtaFooter({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const LINK = `rounded text-[14px] text-(--fg)/60 transition-colors hover:text-(--fg) ${FOCUS}`;
  const cols = [
    { label: t.nav.services, links: SERVICES.map((s) => ({ label: t.services[s.slug].title, href: defeatUrl(lang, `/services/${s.slug}`) })) },
    { label: t.nav.products, links: PRODUCTS.map((p) => ({ label: p.title, href: defeatUrl(lang, `/products/${p.slug}`) })) },
    {
      label: t.footer.company,
      links: [
        { label: t.process.title, href: '#process' },
        { label: t.nav.contact, href: defeatUrl(lang, '/contact') },
        { label: t.nav.payment, href: defeatUrl(lang, '/payment') },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip px-4 pt-16 pb-4 sm:px-6">
      <Cta lang={lang} />

      <footer className="px-2 pt-20 sm:px-4">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="reveal-x" style={{ '--rx': '-40px' } as CSSProperties}>
            <img src="/defeat-text.png" alt="DEFEAT" width={1354} height={279} className="h-6 w-auto" />
            <p className="mt-6 text-3xl leading-[1.05] font-semibold tracking-[-0.02em] font-stretch-125% sm:text-4xl">
              Build.
              <br />
              Improve.
              <br />
              <span className="text-[#e72023]">Never surrender.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-(--fg)/55">{t.footer.about}</p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {cols.map((c, i) => (
              <nav key={c.label} aria-label={c.label} className="reveal-x" style={{ '--rx': '32px', animationRange: `entry ${5 + i * 8}% cover ${30 + i * 5}%` } as CSSProperties}>
                <p className="text-sm font-semibold">{c.label}</p>
                <ul className="mt-4 grid gap-2.5">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} className={`group/l inline-flex items-center gap-0 transition-[gap] duration-300 hover:gap-1.5 ${LINK}`}>
                        <span className="h-px w-0 bg-[#e72023] transition-all duration-300 group-hover/l:w-3" />
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <DotMark />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-(--edge) py-6 text-[13px] text-(--fg)/55">
          <span>© {new Date().getFullYear()} DEFEAT</span>
          <button
            type="button"
            onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}
            className={`group ml-auto flex items-center gap-2 rounded-full py-1 pr-1 pl-3 font-medium text-(--fg) shadow-[0_0_0_1px_var(--edge)] transition-colors hover:bg-(--fg)/[0.04] ${FOCUS}`}
          >
            {t.footer.top}
            <span className="gloss grid size-6 place-items-center rounded-full text-white transition-transform group-hover:-translate-y-0.5">
              <ArrowUpIcon weight="bold" className="size-3.5" />
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}
