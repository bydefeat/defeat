import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from '@phosphor-icons/react';
import { useParams } from 'react-router';
import { CARD, FOCUS, Page, Reveal } from '../components/Page';
import { SERVICE_ART } from '../components/ServicesSection';
import { SERVICES, SITE, TEXT, useLang } from '../i18n';
import { ACCENT } from '../ui';
import { Checks } from './services';
import { mdxComponents } from '../components/mdx/elements';
import { Toc } from '../components/mdx/Toc';
import { getServiceContent } from '../lib/services';

type Slug = (typeof SERVICES)[number]['slug'];
const find = (slug?: string) => SERVICES.find((s) => s.slug === slug);

export const meta = ({ params }: { params: { slug?: string } }) => {
  const s = find(params.slug);
  if (!s) return [{ title: 'DEFEAT' }];
  const svc = TEXT.vi.services[s.slug];
  const url = `${SITE}/services/${s.slug}`;
  return [
    { title: `${svc.title} | DEFEAT` },
    { name: 'description', content: svc.summary },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: url },
    { property: 'og:title', content: `${svc.title} | DEFEAT` },
    { property: 'og:description', content: svc.summary },
    { property: 'og:image', content: `${SITE}/og.png` },
    { name: 'twitter:card', content: 'summary_large_image' },
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: svc.title,
        description: svc.summary,
        url,
        provider: { '@type': 'Organization', name: 'DEFEAT', url: SITE },
        areaServed: 'VN',
      },
    },
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'DEFEAT',
            item: `${SITE}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: TEXT.vi.nav.services,
            item: `${SITE}/services`,
          },
          { '@type': 'ListItem', position: 3, name: svc.title, item: url },
        ],
      },
    },
  ];
};

function Mini({ slug }: { slug: Slug }) {
  const lang = useLang();
  const svc = TEXT[lang].services[slug];
  const Art = SERVICE_ART[slug];
  return (
    <a href={`/services/${slug}`} className={`group flex h-full flex-col ${CARD} p-2 transition duration-500 ease-(--ease-spring) hover:-translate-y-1 ${FOCUS}`}>
      <div aria-hidden className="panel relative flex h-56 items-center justify-center overflow-hidden rounded-[20px] text-(--fg)">
        <Art />
      </div>
      <div className="flex flex-1 items-start justify-between gap-4 px-4 pt-5 pb-4">
        <div>
          <h3 className="text-[17px] font-semibold tracking-tight">{svc.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-(--fg)/55">{svc.summary}</p>
        </div>
        <ArrowUpRightIcon weight="bold" className="mt-1 size-4 shrink-0 text-(--fg)/30 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#e72023]" />
      </div>
    </a>
  );
}

export default function Service() {
  const lang = useLang();
  const t = TEXT[lang];
  const p = t.servicesPage;
  const s = find(useParams().slug);

  if (!s) {
    return (
      <Page lang={lang} title="404" desc={p.all}>
        <div className="flex justify-center pb-24">
          <a href="/services" className={`rounded-xl px-5 py-3 text-sm font-semibold ${ACCENT}`}>
            {p.all}
          </a>
        </div>
      </Page>
    );
  }

  const svc = t.services[s.slug];
  const Art = SERVICE_ART[s.slug];
  const idx = SERVICES.indexOf(s);
  const body = getServiceContent(s.slug, lang);
  const others = [1, 2, 3].map((k) => SERVICES[(idx + k) % SERVICES.length].slug);

  return (
    <Page lang={lang} title={svc.title} desc={svc.summary}>
      <section className="relative mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Reveal x={-40}>
            <div className={`${CARD} p-2`}>
              <div aria-hidden className="panel relative flex h-80 items-center max-sm:h-60 justify-center overflow-hidden rounded-[20px] text-(--fg)">
                <Art />
              </div>
            </div>
          </Reveal>
          <Reveal x={-32} delay={6}>
            <div className={`${CARD} mt-6 p-7`}>
              <h2 className="text-2xl font-semibold tracking-tight font-stretch-125%">{p.included}</h2>
              <div className="mt-5">
                <Checks items={svc.points} />
              </div>
            </div>
          </Reveal>
          {body && (
            <div data-prose className="mt-16">
              <body.Content components={mdxComponents} />
            </div>
          )}
        </div>

        <Reveal x={40} className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <aside className={`${CARD} p-[6px]`}>
            <div className="panel-tint rounded-[22px] p-7">
              <h2 className="text-xl font-semibold tracking-tight">{p.asideTitle}</h2>
              <p className="mt-3 text-sm leading-relaxed text-(--fg)/60">{p.asideDesc}</p>
              <a href="/contact" className={`group mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110 ${ACCENT} ${FOCUS}`}>
                {t.hero.primary}
                <ArrowRightIcon weight="bold" className="size-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="/services"
                className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-(--island) px-5 py-3 text-sm font-semibold shadow-[0_0_0_1px_var(--edge)] transition hover:bg-(--fg)/[0.04] ${FOCUS}`}
              >
                <ArrowLeftIcon weight="bold" className="size-4" />
                {p.all}
              </a>
            </div>
          </aside>
          {body && (
            <div className="mt-8 px-1">
              <Toc label={p.toc} deps={`${s.slug}-${lang}`} />
            </div>
          )}
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-20">
        <Reveal x={-32}>
          <h2 className="text-3xl font-semibold tracking-tight font-stretch-125% sm:text-4xl">{p.others}</h2>
        </Reveal>
        <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {others.map((slug, i) => (
            <li key={slug} className="min-w-0">
              <Reveal delay={i * 5} className="h-full">
                <Mini slug={slug} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
