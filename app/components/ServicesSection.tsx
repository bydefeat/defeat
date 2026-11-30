import { ArrowUpRightIcon, FileCodeIcon, FileTextIcon, FileZipIcon, NavigationArrowIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { SERVICES, TECH, TEXT, defeatUrl, type Lang } from '../i18n';
import { Logo } from './TechSection';

type Slug = (typeof SERVICES)[number]['slug'];

const EASE = 'transition-transform duration-700 ease-(--ease-spring)';
const BAR = 'rounded-full bg-(--fg)/10';

function Chip({ slug, className = '' }: { slug: string; className?: string }) {
  const tech = TECH.find((x) => x.slug === slug)!;
  return (
    <span className={`tile grid size-11 shrink-0 place-items-center rounded-xl ${className}`}>
      <Logo tech={tech} className="size-6" />
    </span>
  );
}

function Fan({ flip }: { flip?: boolean }) {
  const paths = flip ? ['M0 60C24 60 24 22 48 22', 'M0 60C24 60 24 98 48 98'] : ['M0 22C24 22 24 60 48 60', 'M0 98C24 98 24 60 48 60'];
  return (
    <svg width="48" height="120" viewBox="0 0 48 120" fill="none" aria-hidden className="shrink-0">
      {paths.map((d) => (
        <g key={d}>
          <path d={d} stroke="currentColor" strokeOpacity="0.12" />
          <path d={d} stroke="#e72023" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 8" className="motion-safe:animate-flow" />
        </g>
      ))}
    </svg>
  );
}

function System() {
  return (
    <div className="flex items-center">
      <div className="flex flex-col gap-8">
        <Chip slug="react" />
        <Chip slug="flutter" />
      </div>
      <Fan />
      <div className={`tile w-60 overflow-hidden rounded-xl ${EASE} group-hover:-translate-y-1`}>
        <div className="flex items-center gap-1 border-b border-(--tile-ring) px-2.5 py-2">
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
        </div>
        <div className="flex gap-2.5 p-2.5">
          <div className="flex w-10 flex-col gap-1.5 pt-0.5">
            <span className="h-1.5 w-full rounded-full bg-[#e72023]/70" />
            <span className={`h-1.5 w-4/5 ${BAR}`} />
            <span className={`h-1.5 w-full ${BAR}`} />
            <span className={`h-1.5 w-3/5 ${BAR}`} />
          </div>
          <div className="flex-1">
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className="flex-1 rounded-md bg-(--fg)/[0.04] p-1.5">
                  <span className={`block h-1 w-1/2 ${BAR}`} />
                  <span className="mt-1 block h-1.5 w-3/4 rounded-full bg-(--fg)/25" />
                </span>
              ))}
            </div>
            <svg viewBox="0 0 160 52" className="mt-2 w-full" aria-hidden>
              <defs>
                <linearGradient id="sys-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#e72023" stopOpacity="0.22" />
                  <stop offset="1" stopColor="#e72023" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 40C16 38 22 30 36 32S58 20 74 22 96 34 110 26 134 8 160 10V52H0Z" fill="url(#sys-area)" className="draw-fill" />
              <path d="M0 40C16 38 22 30 36 32S58 20 74 22 96 34 110 26 134 8 160 10" fill="none" stroke="#e72023" strokeWidth="1.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" className="draw" />
            </svg>
          </div>
        </div>
      </div>
      <Fan flip />
      <div className="flex flex-col gap-8">
        <Chip slug="postgresql" />
        <Chip slug="redis" />
      </div>
    </div>
  );
}

function Browser() {
  return (
    <div className="relative w-[78%]">
      <div className="tile overflow-hidden rounded-xl">
        <div className="flex items-center gap-1 border-b border-(--tile-ring) px-2.5 py-2">
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="ml-2 h-3 flex-1 rounded bg-(--fg)/[0.05]" />
        </div>
        <div className="px-4 pt-5 pb-6">
          <span className="block h-2.5 w-4/5 rounded-full bg-(--fg)/70" />
          <span className="mt-1.5 block h-2.5 w-3/5 rounded-full bg-(--fg)/70" />
          <span className={`mt-3 block h-1.5 w-full ${BAR}`} />
          <span className={`mt-1.5 block h-1.5 w-2/3 ${BAR}`} />
          <span className="mt-4 block h-5 w-16 rounded-full bg-[#e72023] shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]" />
        </div>
      </div>
      <NavigationArrowIcon
        weight="fill"
        className={`absolute bottom-2 left-24 size-5 -scale-x-100 text-(--fg) drop-shadow-[0_2px_3px_rgb(0_0_0/0.3)] ${EASE} group-hover:-translate-x-6 group-hover:-translate-y-1`}
      />
      <Chip slug="nextdotjs" className="absolute -top-4 -right-4 rotate-6" />
    </div>
  );
}

function Screen({ accent }: { accent?: boolean }) {
  return (
    <div className="h-full rounded-t-[1.35rem] bg-(--bg) px-2 pt-2 shadow-[inset_0_0_0_1px_var(--tile-ring)]">
      <div className="mx-auto h-2.5 w-8 rounded-full bg-(--fg)/85" />
      <div className={`mt-3 h-12 rounded-lg ${accent ? 'bg-[#e72023]' : 'bg-(--fg)/10'}`} />
      {[0, 1, 2].map((i) => (
        <div key={i} className="mt-2 flex items-center gap-1.5">
          <span className="size-3.5 rounded-md bg-(--fg)/10" />
          <span className={`h-1.5 flex-1 ${BAR}`} />
        </div>
      ))}
    </div>
  );
}

function Phones() {
  return (
    <div className="relative h-full w-56">
      <div className={`tile absolute bottom-0 left-2 h-44 w-28 origin-bottom -rotate-8 rounded-t-[1.6rem] p-1.5 pb-0 opacity-80 ${EASE} group-hover:-rotate-12`}>
        <Screen />
      </div>
      <div className={`tile absolute right-4 bottom-0 h-48 w-28 rounded-t-[1.6rem] p-1.5 pb-0 ${EASE} group-hover:-translate-y-2`}>
        <Screen accent />
      </div>
      <Chip slug="flutter" className="absolute top-8 right-0 z-10 -rotate-6" />
    </div>
  );
}

function Board() {
  const cols = [
    { cards: 2, hot: false },
    { cards: 1, hot: true },
    { cards: 2, hot: false },
  ];
  return (
    <div className="flex w-[86%] gap-2">
      {cols.map((c, i) => (
        <div key={i} className="flex flex-1 flex-col gap-1.5 rounded-xl bg-(--fg)/[0.035] p-1.5 shadow-[inset_0_0_0_1px_var(--tile-ring)]">
          <span className="flex items-center gap-1 px-1 py-0.5">
            <span className={`size-1.5 rounded-full ${c.hot ? 'bg-[#e72023]' : 'bg-(--fg)/25'}`} />
            <span className={`h-1 w-8 ${BAR}`} />
          </span>
          {Array.from({ length: c.cards }, (_, j) => (
            <div key={j} className={`tile rounded-lg p-2 ${c.hot ? `${EASE} group-hover:translate-x-3 group-hover:rotate-3` : ''}`}>
              <span className="block h-1.5 w-4/5 rounded-full bg-(--fg)/45" />
              <span className={`mt-1 block h-1 w-1/2 ${BAR}`} />
              <span className="mt-2 flex items-center justify-between">
                <span className={`h-2.5 w-7 rounded ${c.hot ? 'bg-[#e72023]/15' : 'bg-(--fg)/[0.06]'}`} />
                <span className={`size-3.5 rounded-full ${c.hot ? 'bg-linear-to-b from-[#ff5a5f] to-[#c8102e]' : 'bg-linear-to-b from-(--fg)/15 to-(--fg)/30'}`} />
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Files() {
  const files = [
    { icon: FileTextIcon, name: 'README.md', size: '6 KB', cls: 'bottom-[7.25rem] scale-[0.86] opacity-60 group-hover:-translate-y-3' },
    { icon: FileCodeIcon, name: 'docker-compose.yml', size: '2 KB', cls: 'bottom-[5rem] scale-[0.93] opacity-85 group-hover:-translate-y-2' },
    { icon: FileZipIcon, name: 'source.zip', size: '24.3 MB', cls: 'bottom-[2.75rem] group-hover:-translate-y-1', hot: true },
  ];
  return (
    <div className="relative h-full w-64">
      {files.map((f) => (
        <div key={f.name} className={`tile absolute inset-x-5 flex items-center gap-2.5 rounded-xl px-2.5 py-2 ${EASE} ${f.cls}`}>
          <f.icon weight="duotone" className={`size-5 ${f.hot ? 'text-[#e72023]' : 'text-(--fg)/45'}`} />
          <span className="flex-1 text-[11px] font-semibold">{f.name}</span>
          <span className="text-[10px] text-(--fg)/45 tabular-nums">{f.size}</span>
        </div>
      ))}
      <div className="tile absolute inset-x-0 bottom-0 h-12 rounded-t-2xl">
        <div className="mx-3 mt-2 h-2 rounded-full bg-(--fg)/[0.06] shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)]" />
      </div>
    </div>
  );
}

function Pipeline() {
  const nodes = [
    { slug: 'docker', name: 'Docker' },
    { slug: 'kubernetes', name: 'Kubernetes' },
    { slug: 'aws', name: 'AWS' },
    { slug: 'cloudflare', name: 'Cloudflare' },
  ];
  const cmds = ['docker build -t defeat/api .', 'kubectl rollout status deploy/api', 'wrangler deploy --env production'];
  return (
    <div className="relative w-[82%]">
      <div className="absolute inset-x-6 top-[22px] h-px bg-(--fg)/12">
        <span className="absolute top-1/2 size-1.5 -translate-1/2 rounded-full bg-[#e72023] shadow-[0_0_10px_2px_rgb(231_32_35/0.6)] motion-safe:animate-travel motion-reduce:hidden" />
      </div>
      <div className="relative flex justify-between">
        {nodes.map((n, i) => (
          <div key={n.slug} className={`flex flex-col items-center gap-2 ${EASE} group-hover:-translate-y-1`} style={{ transitionDelay: `${i * 60}ms` }}>
            <span className="relative">
              <Chip slug={n.slug} />
              <span className="pointer-events-none absolute inset-0 rounded-xl motion-safe:animate-ping-chip" style={{ animationDelay: `${i}s` }} />
            </span>
            <span className="text-[11px] font-medium text-(--fg)/55">{n.name}</span>
          </div>
        ))}
      </div>
      <div className={`tile mx-auto mt-6 w-[78%] rounded-xl px-3.5 py-3 font-mono text-[10.5px] leading-[1.9] ${EASE} group-hover:-translate-y-1`}>
        {cmds.map((c, i) => {
          const last = i === cmds.length - 1;
          return (
            <p key={c} className="flex items-center gap-2 text-(--fg)/60">
              <span className={last ? 'text-[#e72023]' : 'text-(--fg)/30'}>$</span>
              {last ? (
                <span
                  className="overflow-hidden whitespace-nowrap motion-safe:animate-type"
                  style={{ '--n': `${c.length}ch`, animationTimingFunction: `steps(${c.length})` } as React.CSSProperties}
                >
                  {c}
                </span>
              ) : (
                c
              )}
              {last && <span className="h-3 w-1.5 bg-(--fg)/60 motion-safe:animate-pulse" />}
            </p>
          );
        })}
      </div>
    </div>
  );
}

const CARDS: { slug: Slug; span: string; art: () => ReactNode }[] = [
  { slug: 'custom-software', span: 'md:col-span-4', art: System },
  { slug: 'web-development', span: 'md:col-span-2', art: Browser },
  { slug: 'mobile-apps', span: 'md:col-span-2', art: Phones },
  { slug: 'cloud-devops', span: 'md:col-span-4', art: Pipeline },
  { slug: 'dedicated-team', span: 'md:col-span-3', art: Board },
  { slug: 'source-code-solutions', span: 'md:col-span-3', art: Files },
];

export function ServicesSection({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <section id="services" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24">
      <h2 className="text-4xl font-semibold tracking-tight font-stretch-125% sm:text-5xl">{t.nav.services}</h2>
      <p className="mt-4 max-w-xl text-lg text-(--fg)/60">{t.header.servicesIntro}</p>
      <ul className="mt-12 grid gap-4 md:grid-cols-6">
        {CARDS.map(({ slug, span, art: Art }, i) => (
          <li key={slug} className={`reveal ${span}`} style={{ animationRange: `entry ${(i % 2) * 12}% entry ${70 + (i % 2) * 12}%` }}>
            <a
              href={defeatUrl(lang, `/services/${slug}`)}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
              }}
              className="group relative flex h-full flex-col rounded-[26px] bg-(--island) p-2 [box-shadow:var(--card-shadow)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e72023]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-10 rounded-[26px] p-px opacity-0 transition-opacity duration-500 [background:radial-gradient(320px_circle_at_var(--mx)_var(--my),rgb(231_32_35/0.7),transparent_70%)] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] group-hover:opacity-100"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-10 rounded-[26px] opacity-0 transition-opacity duration-500 [background:radial-gradient(420px_circle_at_var(--mx)_var(--my),rgb(231_32_35/0.06),transparent_65%)] group-hover:opacity-100"
              />
              <div aria-hidden className="panel relative flex h-64 items-center justify-center overflow-hidden rounded-[20px] text-(--fg)">
                <Art />
              </div>
              <div className="flex flex-1 items-start justify-between gap-6 px-4 pt-5 pb-4">
                <div>
                  <h3 className="text-[17px] font-semibold tracking-tight">{t.services[slug].title}</h3>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-(--fg)/55">{t.services[slug].summary}</p>
                </div>
                <ArrowUpRightIcon weight="bold" className="mt-1 size-4 shrink-0 text-(--fg)/30 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#e72023]" />
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
