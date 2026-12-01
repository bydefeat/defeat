import { ArrowRightIcon, CheckIcon, CodeIcon } from '@phosphor-icons/react';
import type { CSSProperties } from 'react';
import { TEXT, formatVnd, type Lang } from '../i18n';
import { getProduct, listProducts } from '../lib/products';
import { ACCENT } from '../ui';
import { StackLogo } from './StackLogo';

const FLOAT = (d: number, dur = 6): CSSProperties => ({ animation: `float ${dur}s ease-in-out ${d}s infinite` });
const RX = (x: string, r = 'entry 5% cover 30%') => ({ '--rx': x, animationRange: r }) as CSSProperties;

export function ProductShowcase({ slug, lang, heading = 'h3' }: { slug: string; lang: Lang; heading?: 'h2' | 'h3' }) {
  const t = TEXT[lang];
  const pp = t.productsPage;
  const p = getProduct(slug, lang)!;
  const m = p.meta;
  const H = heading;
  const price = m.listPriceVnd ? formatVnd(m.listPriceVnd, lang) : pp.contactPrice;
  const href = `/products/${slug}`;
  return (
    <div className="reveal-x grid gap-2 rounded-[28px] bg-(--island) p-2 [box-shadow:var(--card-shadow)] lg:grid-cols-[1.25fr_1fr]" style={RX('0px')}>
      <a href={href} tabIndex={-1} aria-hidden className="panel-tint relative block h-[22rem] overflow-hidden rounded-[22px] sm:h-[26rem]">
        <div className="absolute top-1/2 left-1/2 w-[min(88%,34rem)] -translate-1/2">
          {m.icon && (
            <div className="absolute top-[18%] -left-[4%] w-[31%] -rotate-[9deg] motion-reduce:animate-none" style={FLOAT(0.4)}>
              <div className="tile rounded-2xl p-3">
                <img src={m.icon} alt="" width={96} height={96} loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
                <p className="mt-2.5 truncate text-[12px] font-semibold">{m.title}</p>
                <p className="text-[10px] text-(--fg)/50">{pp.categories[m.category]}</p>
              </div>
            </div>
          )}
          <div className="relative z-10 mx-auto w-[50%] motion-reduce:animate-none" style={FLOAT(0, 7)}>
            <span className="tile absolute -top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap">
              <CodeIcon weight="bold" className="size-3.5 text-[#e72023]" />
              {pp.categories[m.category]}
            </span>
            <div className="tile overflow-hidden rounded-2xl p-2">
              {m.cover && <img src={m.cover} alt="" width={960} height={540} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-xl object-cover" />}
              <div className="px-2 pt-3 pb-2">
                <p className="text-[14px] font-semibold">{m.title}</p>
                <p className="mt-0.5 text-[11px] text-(--fg)/50">{pp.owned}</p>
                <p className="mt-2 text-[15px] font-bold text-[#e72023]">{price}</p>
              </div>
            </div>
          </div>
          <div className="absolute top-[24%] -right-[4%] w-[33%] rotate-[8deg] motion-reduce:animate-none" style={FLOAT(1.1, 6.5)}>
            <div className="tile rounded-2xl p-3">
              <p className="text-[10px] text-(--fg)/50">{pp.techStack}</p>
              <ul className="mt-2 grid gap-1.5">
                {m.techStack.slice(0, 5).map((s) => (
                  <li key={s} className="flex items-center gap-1.5 text-[11px] font-medium">
                    <StackLogo name={s} className="size-3" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </a>

      <div className="flex flex-col justify-center p-6 sm:p-9">
        <H className="text-3xl font-semibold tracking-tight font-stretch-125%">
          <a href={href} className="hover:text-[#e72023]">
            {m.title}
          </a>
        </H>
        <p className="mt-3 leading-relaxed text-(--fg)/60">{m.summary}</p>
        {m.listPriceVnd && <p className="mt-6 text-sm text-(--fg)/50">{pp.from}</p>}
        <p className={`text-3xl font-bold tracking-tight text-[#e72023] tabular-nums ${m.listPriceVnd ? '' : 'mt-6'}`}>{price}</p>
        <ul className="mt-6 grid gap-2.5">
          {m.features.slice(0, 4).map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-[15px]">
              <span className="gloss mt-0.5 grid size-5 shrink-0 place-items-center rounded-full">
                <CheckIcon weight="bold" className="size-[11px] text-white" />
              </span>
              {f}
            </li>
          ))}
        </ul>
        <a href={href} className={`group mt-8 inline-flex w-fit items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110 ${ACCENT}`}>
          {pp.detail}
          <ArrowRightIcon weight="bold" className="size-4 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>
    </div>
  );
}

export function ProductsSection({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <section id="products" className="mx-auto max-w-7xl scroll-mt-24 overflow-x-clip px-6 py-24">
      <h2 className="reveal-x text-4xl font-semibold tracking-tight font-stretch-125% sm:text-5xl" style={RX('-48px')}>
        {t.nav.products}
      </h2>
      <p className="reveal-x mt-4 max-w-xl text-lg text-(--fg)/60" style={RX('-32px', 'entry 15% cover 40%')}>
        {t.header.productsIntro}
      </p>
      <div className="mt-12 grid gap-6">
        {listProducts(lang).map((p) => (
          <ProductShowcase key={p.slug} slug={p.slug} lang={lang} />
        ))}
      </div>
    </section>
  );
}
