import { ArrowRightIcon, CheckIcon } from '@phosphor-icons/react';
import type { CSSProperties } from 'react';
import { CARD, FOCUS, Page } from '../components/Page';
import { SERVICE_ART } from '../components/ServicesSection';
import { SERVICES, SITE, TEXT, useLang } from '../i18n';

const vi = TEXT.vi.servicesPage;
const url = `${SITE}/services`;

export const meta = () => [
  { title: `${vi.title} | DEFEAT` },
  { name: 'description', content: vi.desc },
  { tagName: 'link', rel: 'canonical', href: url },
  { property: 'og:type', content: 'website' },
  { property: 'og:url', content: url },
  { property: 'og:title', content: `${vi.title} | DEFEAT` },
  { property: 'og:description', content: vi.desc },
  { property: 'og:image', content: `${SITE}/og.png` },
  { name: 'twitter:card', content: 'summary_large_image' },
  {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: TEXT.vi.services[s.slug].title, url: `${SITE}/services/${s.slug}` })),
    },
  },
];

export function Checks({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((p) => (
        <li key={p} className="flex items-center gap-2.5 text-[15px]">
          <span className="gloss grid size-5 shrink-0 place-items-center rounded-full">
            <CheckIcon weight="bold" className="size-[11px] text-white" />
          </span>
          {p}
        </li>
      ))}
    </ul>
  );
}

export default function Services() {
  const lang = useLang();
  const t = TEXT[lang];
  const p = t.servicesPage;

  return (
    <Page lang={lang} title={p.title} desc={p.desc}>
      <ol className="relative mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 pb-8">
        {SERVICES.map((s, i) => {
          const Art = SERVICE_ART[s.slug];
          const flip = i % 2 === 1;
          const svc = t.services[s.slug];
          return (
            <li key={s.slug} className="grid grid-cols-1 items-center gap-8 py-8 lg:grid-cols-2 lg:gap-16">
              <div className={`reveal-x min-w-0 ${flip ? 'lg:order-2' : ''}`} style={{ '--rx': flip ? '48px' : '-48px' } as CSSProperties}>
                <a href={`/services/${s.slug}`} aria-label={svc.title} className={`block ${CARD} p-2 transition duration-500 ease-(--ease-spring) hover:-translate-y-1 ${FOCUS}`}>
                  <div aria-hidden className="panel relative flex h-72 items-center max-sm:h-60 justify-center overflow-hidden rounded-[20px] text-(--fg)">
                    <Art />
                  </div>
                </a>
              </div>
              <div className={`reveal-x min-w-0 ${flip ? 'lg:order-1' : ''}`} style={{ '--rx': flip ? '-32px' : '32px' } as CSSProperties}>
                <p className="font-mono text-sm text-[#e72023]">{String(i + 1).padStart(2, '0')}</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance font-stretch-125% sm:text-4xl">{svc.title}</h2>
                <p className="mt-3 max-w-lg text-lg leading-relaxed text-(--fg)/60">{svc.summary}</p>
                <p className="mt-6 text-sm text-(--fg)/45">{p.included}</p>
                <div className="mt-3">
                  <Checks items={svc.points} />
                </div>
                <a href={`/services/${s.slug}`} className={`group mt-7 inline-flex items-center gap-2 rounded-full bg-(--island) py-2 pr-2 pl-4 text-sm font-semibold shadow-[0_0_0_1px_var(--edge)] transition hover:shadow-[0_0_0_1px_rgb(231_32_35/0.45)] ${FOCUS}`}>
                  {p.detail}
                  <span className="gloss grid size-7 place-items-center rounded-full text-white transition-transform group-hover:translate-x-0.5">
                    <ArrowRightIcon weight="bold" className="size-3.5" />
                  </span>
                </a>
              </div>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}
