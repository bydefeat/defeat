import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, CheckIcon, InfoIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { mdxComponents } from '../components/mdx/elements';
import { CARD, FOCUS, Page, Reveal } from '../components/Page';
import { SITE, TEXT, formatVnd, useLang } from '../i18n';
import { getProduct } from '../lib/products';
import { ACCENT } from '../ui';
import { StackLogo } from '../components/StackLogo';

export const meta = ({ params }: { params: { slug?: string } }) => {
  const p = getProduct(params.slug, 'vi');
  if (!p) return [{ title: 'DEFEAT' }];
  const m = p.meta;
  const url = `${SITE}/products/${p.slug}`;
  const image = m.cover ? `${SITE}${m.cover}` : `${SITE}/og.png`;
  return [
    { title: `${m.title} | DEFEAT` },
    { name: 'description', content: m.summary },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'product' },
    { property: 'og:url', content: url },
    { property: 'og:title', content: `${m.title} | DEFEAT` },
    { property: 'og:description', content: m.summary },
    { property: 'og:image', content: image },
    { name: 'twitter:card', content: 'summary_large_image' },
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: m.title,
        description: m.summary,
        url,
        image,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        publisher: { '@type': 'Organization', name: 'DEFEAT', url: SITE },
        ...(m.listPriceVnd ? { offers: { '@type': 'Offer', price: m.listPriceVnd, priceCurrency: 'VND', availability: 'https://schema.org/InStock', url } } : {}),
      },
    },
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DEFEAT', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: TEXT.vi.nav.products, item: `${SITE}/products` },
          { '@type': 'ListItem', position: 3, name: m.title, item: url },
        ],
      },
    },
  ];
};

function Toc({ label, deps }: { label: string; deps: unknown }) {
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
      { rootMargin: '-20% 0px -70% 0px' },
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

export default function Product() {
  const lang = useLang();
  const t = TEXT[lang];
  const pp = t.productsPage;
  const p = getProduct(useParams().slug, lang);

  if (!p) {
    return (
      <Page lang={lang} title="404" desc={pp.all}>
        <div className="flex justify-center pb-24">
          <a href="/products" className={`rounded-xl px-5 py-3 text-sm font-semibold ${ACCENT}`}>
            {pp.all}
          </a>
        </div>
      </Page>
    );
  }

  const { meta: m, Content } = p;
  const price = m.listPriceVnd ? formatVnd(m.listPriceVnd, lang) : pp.contactPrice;

  return (
    <Page lang={lang} title={m.title} desc={m.summary}>
      <section className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
        <article className="min-w-0">
          {m.cover && (
            <Reveal>
              <div className={`${CARD} p-1.5`}>
                <img src={m.cover} alt={m.coverAlt ?? m.title} width={1920} height={1080} fetchPriority="high" className="w-full rounded-[22px]" />
              </div>
            </Reveal>
          )}
          {(m.features.length > 0 || m.techStack.length > 0) && (
            <Reveal delay={4}>
              <div className={`${CARD} mt-6 grid gap-8 p-6 sm:p-7 md:grid-cols-[1.4fr_1fr]`}>
                <div>
                  <p className="font-semibold">{pp.features}</p>
                  <ul className="mt-4 grid gap-2.5">
                    {m.features.map((f) => (
                      <li key={f} className="flex gap-2.5 text-sm leading-relaxed text-(--fg)/75">
                        <span className="gloss mt-0.5 grid size-4 shrink-0 place-items-center rounded-full">
                          <CheckIcon weight="bold" className="size-2.5 text-white" />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold">{pp.techStack}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {m.techStack.map((x) => (
                      <li key={x} className="flex items-center gap-1.5 rounded-full bg-(--fg)/[0.04] py-1 pr-3 pl-2 text-xs font-medium shadow-[inset_0_0_0_1px_var(--edge)]">
                        <StackLogo name={x} className="size-3.5" />
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          )}
          {p.fallback && (
            <p className="mt-8 flex items-center gap-2 rounded-xl bg-(--fg)/[0.04] px-4 py-3 text-sm text-(--fg)/60">
              <InfoIcon weight="fill" className="size-4 shrink-0 text-[#e72023]" />
              {pp.fallback}
            </p>
          )}
          <div data-prose className="mt-12">
            <Content components={mdxComponents} />
          </div>
        </article>

        <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <div className="grid gap-6">
            <div className={`${CARD} p-[6px]`}>
              <div className="panel-tint rounded-[22px] p-6">
                <div className="flex items-center gap-3">
                  {m.icon && <img src={m.icon} alt="" width={48} height={48} className="size-12 rounded-xl shadow-[0_6px_14px_-6px_rgb(0_0_0/0.4)]" />}
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{m.title}</p>
                    <p className="text-xs text-(--fg)/50">{pp.categories[m.category]}</p>
                  </div>
                </div>
                {m.listPriceVnd && <p className="mt-6 text-sm text-(--fg)/50">{pp.from}</p>}
                <p className={`text-3xl font-bold tracking-tight text-[#e72023] tabular-nums ${m.listPriceVnd ? '' : 'mt-6'}`}>{price}</p>
                <a href="/contact" className={`group mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110 ${ACCENT} ${FOCUS}`}>
                  {pp.quote}
                  <ArrowRightIcon weight="bold" className="size-4 transition-transform group-hover:translate-x-0.5" />
                </a>
                {m.demoUrl && (
                  <a href={m.demoUrl} target="_blank" rel="noreferrer" className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-(--island) px-5 py-3 text-sm font-semibold shadow-[0_0_0_1px_var(--edge)] ${FOCUS}`}>
                    {pp.demo}
                    <ArrowUpRightIcon weight="bold" className="size-4" />
                  </a>
                )}
                <a href="/payment" className={`mt-2.5 flex w-full items-center justify-center rounded-xl bg-(--island) px-5 py-3 text-sm font-semibold shadow-[0_0_0_1px_var(--edge)] transition hover:bg-(--fg)/[0.04] ${FOCUS}`}>
                  {pp.payment}
                </a>
              </div>
            </div>

            <Toc label={pp.toc} deps={`${p.slug}-${lang}`} />

            <a href="/products" className="inline-flex items-center gap-2 text-sm font-medium text-(--fg)/60 hover:text-(--fg)">
              <ArrowLeftIcon weight="bold" className="size-4" />
              {pp.all}
            </a>
          </div>
        </aside>
      </section>
    </Page>
  );
}
