import { ArrowRightIcon, CheckIcon, CodeIcon } from '@phosphor-icons/react';
import type { CSSProperties } from 'react';
import { PRODUCTS, TEXT, defeatUrl, formatVnd, type Lang } from '../i18n';
import { ACCENT } from '../ui';

const FLOAT = (d: number, dur = 6): CSSProperties => ({ animation: `float ${dur}s ease-in-out ${d}s infinite` });

export function ProductsSection({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const RX = (x: string, r = 'entry 5% cover 30%') => ({ '--rx': x, animationRange: r }) as CSSProperties;
  return (
    <section id="products" className="mx-auto max-w-7xl scroll-mt-24 overflow-x-clip px-6 py-24">
      <h2 className="reveal-x text-4xl font-semibold tracking-tight font-stretch-125% sm:text-5xl" style={RX('-48px')}>
        {t.nav.products}
      </h2>
      <p className="reveal-x mt-4 max-w-xl text-lg text-(--fg)/60" style={RX('-32px', 'entry 15% cover 40%')}>
        {t.header.productsIntro}
      </p>

      {PRODUCTS.map((p) => {
        const href = defeatUrl(lang, `/products/${p.slug}`);
        return (
          <div key={p.slug} className="reveal-x mt-12 grid gap-2 rounded-[28px] bg-(--island) p-2 [box-shadow:var(--card-shadow)] lg:grid-cols-[1.25fr_1fr]" style={RX('0px')}>
            <div aria-hidden className="panel-tint relative h-[22rem] overflow-hidden rounded-[22px] sm:h-[26rem]">
              <div className="absolute top-1/2 left-1/2 w-[min(88%,34rem)] -translate-1/2">
                <div className="absolute -left-[4%] top-[18%] w-[31%] -rotate-[9deg] motion-reduce:animate-none" style={FLOAT(0.4)}>
                  <div className="tile rounded-2xl p-3">
                    <img src={p.icon} alt="" width={96} height={96} loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
                    <p className="mt-2.5 truncate text-[12px] font-semibold">{p.title}</p>
                    <p className="text-[10px] text-(--fg)/50">{t.products[p.slug].category}</p>
                  </div>
                </div>

                <div className="relative z-10 mx-auto w-[50%] motion-reduce:animate-none" style={FLOAT(0, 7)}>
                  <span className="tile absolute -top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap">
                    <CodeIcon weight="bold" className="size-3.5 text-[#e72023]" />
                    {t.products[p.slug].category}
                  </span>
                  <div className="tile overflow-hidden rounded-2xl p-2">
                    <img src={p.cover} alt="" width={960} height={540} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-xl object-cover" />
                    <div className="px-2 pt-3 pb-2">
                      <p className="text-[14px] font-semibold">{p.title}</p>
                      <p className="mt-0.5 text-[11px] text-(--fg)/50">{t.header.perks[0]}</p>
                      <p className="mt-2 text-[15px] font-bold text-[#e72023]">{formatVnd(p.priceVnd, lang)}</p>
                    </div>
                  </div>
                </div>

                <div className="absolute -right-[4%] top-[24%] w-[33%] rotate-[8deg] motion-reduce:animate-none" style={FLOAT(1.1, 6.5)}>
                  <div className="tile rounded-2xl p-3">
                    <p className="text-[10px] text-(--fg)/50">Tech stack</p>
                    <ul className="mt-2 grid gap-1.5">
                      {p.techStack.map((s) => (
                        <li key={s} className="flex items-center gap-1.5 text-[11px] font-medium">
                          <span className="size-1.5 rounded-full bg-[#e72023]" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center p-6 sm:p-9">
              <h3 className="text-3xl font-semibold tracking-tight font-stretch-125%">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-(--fg)/60">{t.products[p.slug].summary}</p>
              <p className="mt-6 text-sm text-(--fg)/50">{t.header.priceFrom}</p>
              <p className="text-3xl font-bold tracking-tight text-[#e72023] tabular-nums">{formatVnd(p.priceVnd, lang)}</p>
              <ul className="mt-6 grid gap-2.5">
                {t.header.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5 text-[15px]">
                    <span className="gloss grid size-5 shrink-0 place-items-center rounded-full">
                      <CheckIcon weight="bold" className="size-[11px] text-white" />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
              <a href={href} className={`group mt-8 inline-flex w-fit items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110 ${ACCENT}`}>
                {t.hero.secondary}
                <ArrowRightIcon weight="bold" className="size-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
        );
      })}
    </section>
  );
}
