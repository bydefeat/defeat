import { ArrowRightIcon, ArrowUpIcon, ChatCircleDotsIcon, FacebookLogoIcon, GithubLogoIcon, TelegramLogoIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CONTACT, PRODUCTS, SERVICES, TEXT, defeatUrl, type Lang } from '../i18n';

const SOCIALS = [
  { href: CONTACT.zalo, label: 'Zalo', icon: ChatCircleDotsIcon },
  { href: CONTACT.telegram, label: 'Telegram', icon: TelegramLogoIcon },
  { href: CONTACT.facebook, label: 'Facebook', icon: FacebookLogoIcon },
  { href: CONTACT.github, label: 'GitHub', icon: GithubLogoIcon },
];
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
        <h2 id="cta-title" className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance font-stretch-125% sm:text-5xl lg:text-[3.4rem]">
          {t.cta.title[0]}
          <br />
          <span className="text-(--fg)/50">{t.cta.title[1]}</span>
        </h2>
        <p className="mt-5 max-w-md text-(--fg)/60">{t.cta.desc}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a href="/contact" className={`group inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition hover:brightness-110 ${ACCENT} ${FOCUS}`}>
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

const MARK = 'url(/defeat-text.png) center top / 100% auto no-repeat';

function Wordmark() {
  const m = { mask: MARK, WebkitMask: MARK };
  return (
    <div aria-hidden className="relative mt-10 aspect-[1354/150] w-full overflow-hidden">
      <div className="reveal-rise absolute inset-x-0 top-[6%] aspect-[1354/279]">
        <div className="absolute inset-0 translate-y-2 bg-[#e72023] opacity-50 blur-xl" style={m} />
        <div className="absolute inset-0 bg-linear-to-b from-[#ff7175] via-[#ee262c] to-[#a80f19]" style={m} />
        <div className="absolute inset-0 bg-linear-to-b from-white/50 via-transparent via-30% to-transparent" style={m} />
      </div>
    </div>
  );
}

export function CtaFooter({ lang, cta = true }: { lang: Lang; cta?: boolean }) {
  const t = TEXT[lang];
  const LINK = `rounded text-[14px] text-(--fg)/75 transition-colors hover:text-[#e72023] ${FOCUS}`;
  const cols = [
    { label: t.nav.services, links: SERVICES.map((s) => ({ label: t.services[s.slug].title, href: defeatUrl(lang, `/services/${s.slug}`) })) },
    { label: t.nav.products, links: PRODUCTS.map((p) => ({ label: p.title, href: defeatUrl(lang, `/products/${p.slug}`) })) },
    {
      label: t.footer.company,
      links: [
        { label: t.process.title, href: '/#process' },
        { label: t.nav.contact, href: '/contact' },
        { label: t.nav.payment, href: '/payment' },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip px-4 pt-16 pb-4 sm:px-6 [&>footer:first-child]:mt-0">
      {cta && <Cta lang={lang} />}

      <footer className="panel relative mt-4 overflow-hidden rounded-[28px] [box-shadow:var(--card-shadow)]">
        <div className="grid gap-10 px-6 pt-9 sm:px-10 lg:grid-cols-[1.1fr_2.2fr_auto] lg:gap-8">
          <div className="reveal-x" style={{ '--rx': '-32px' } as CSSProperties}>
            <img src="/defeat-text.png" alt="DEFEAT" width={1354} height={279} className="h-6 w-auto" />
            <p className="mt-4 max-w-64 text-sm leading-relaxed text-(--fg)/55">{t.footer.about}</p>
            <div className="mt-6 flex gap-2">
              {SOCIALS.map(({ href, label, icon: I }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className={`grid size-10 place-items-center rounded-full bg-(--fg) text-(--bg) transition hover:-translate-y-0.5 hover:bg-[#e72023] hover:text-white ${FOCUS}`}
                >
                  <I weight="fill" className="size-[18px]" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {cols.map((c, i) => (
              <nav key={c.label} aria-label={c.label} className="reveal-x" style={{ '--rx': '24px', animationRange: `entry ${5 + i * 6}% cover ${28 + i * 4}%` } as CSSProperties}>
                <p className="text-xs text-(--fg)/45">{c.label}</p>
                <ul className="mt-4 grid gap-2.5">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} className={LINK}>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="flex flex-col items-start gap-5 lg:items-end lg:text-right">
            <a href="/contact" className={`group relative inline-flex rounded-xl ${FOCUS}`}>
              <span aria-hidden className="absolute inset-x-3 -bottom-2 h-5 rounded-full bg-[#e72023]/55 blur-lg" />
              <span className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition hover:brightness-110 ${ACCENT}`}>
                {t.hero.primary}
                <ArrowRightIcon weight="bold" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
            <div className="grid gap-1.5 text-xs text-(--fg)/55">
              <a href={`mailto:${CONTACT.email}`} className={`rounded hover:text-(--fg) ${FOCUS}`}>
                {CONTACT.email}
              </a>
              <a href={`tel:${CONTACT.tel}`} className={`rounded hover:text-(--fg) ${FOCUS}`}>
                {CONTACT.phone}
              </a>
              <span>© {new Date().getFullYear()} DEFEAT</span>
            </div>
            <button
              type="button"
              onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}
              className={`group flex items-center gap-2 rounded-full py-1 pr-1 pl-3 text-[13px] font-medium shadow-[0_0_0_1px_var(--edge)] transition-colors hover:bg-(--fg)/[0.04] ${FOCUS}`}
            >
              {t.footer.top}
              <span className="gloss grid size-6 place-items-center rounded-full text-white transition-transform group-hover:-translate-y-0.5">
                <ArrowUpIcon weight="bold" className="size-3.5" />
              </span>
            </button>
          </div>
        </div>

        <Wordmark />
      </footer>
    </div>
  );
}
