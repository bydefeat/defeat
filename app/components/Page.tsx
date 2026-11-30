import { CheckIcon, CopyIcon } from '@phosphor-icons/react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Lang } from '../i18n';
import { CtaFooter } from './CtaFooter';
import { Header } from './Header';

export const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e72023]';
export const FIELD =
  'w-full rounded-xl bg-(--bg) px-4 py-3 text-[15px] shadow-[inset_0_0_0_1px_var(--edge)] outline-none transition-shadow placeholder:text-(--fg)/35 focus:shadow-[inset_0_0_0_1.5px_#e72023,0_0_0_4px_rgb(231_32_35/0.12)]';
export const CARD = 'rounded-[28px] bg-(--island) [box-shadow:var(--card-shadow)]';

export function Page({ lang, title, desc, cta = true, children }: { lang: Lang; title: string; desc: string; cta?: boolean; children: ReactNode }) {
  return (
    <>
      <Header lang={lang} />
      <main className="relative overflow-x-clip">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] [background:radial-gradient(50%_70%_at_50%_0%,rgb(231_32_35/0.14),transparent_70%)] [mask-image:linear-gradient(#000,transparent)]"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] [background:radial-gradient(circle,color-mix(in_srgb,var(--fg)_14%,transparent)_1px,transparent_1.5px)_0_0/22px_22px] [mask-image:radial-gradient(60%_70%_at_50%_0%,#000,transparent)]" />
        <header key={lang} className="relative mx-auto max-w-7xl px-6 pt-40 pb-14 text-center">
          <h1 className="mx-auto max-w-4xl animate-fade-up text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.035em] text-balance font-stretch-125% motion-reduce:animate-none sm:text-6xl">
            {title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-lg leading-relaxed text-(--fg)/60 motion-reduce:animate-none" style={{ animationDelay: '120ms' }}>
            {desc}
          </p>
        </header>
        {children}
      </main>
      <CtaFooter lang={lang} cta={cta} />
    </>
  );
}

export function Reveal({ children, x = 0, delay = 0, className = '' }: { children: ReactNode; x?: number; delay?: number; className?: string }) {
  return (
    <div className={`reveal-x ${className}`} style={{ '--rx': `${x}px`, animationRange: `entry ${5 + delay}% cover ${30 + delay}%` } as CSSProperties}>
      {children}
    </div>
  );
}

export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value);
        setOk(true);
        setTimeout(() => setOk(false), 1600);
      }}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-(--island) px-2.5 py-1.5 text-xs font-medium shadow-[0_0_0_1px_var(--edge),0_1px_2px_rgb(0_0_0/0.06)] transition hover:bg-(--fg)/[0.04] ${FOCUS}`}
    >
      {ok ? <CheckIcon weight="bold" className="size-3.5 text-[#22c55e]" /> : <CopyIcon weight="bold" className="size-3.5" />}
      {ok ? done : label}
    </button>
  );
}

export function Steps({ items }: { items: { title: string; desc: string }[] }) {
  return (
    <ol className={`grid gap-4 sm:grid-cols-2 ${items.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {items.map((s, i) => (
        <li key={s.title} className="relative">
          <Reveal x={0} delay={i * 6} className="h-full">
            <div className={`${CARD} relative h-full p-6`}>
              <span className="gloss grid size-9 place-items-center rounded-full text-sm text-white ring-2 ring-white/70 dark:ring-white/20">{i + 1}</span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-(--fg)/60">{s.desc}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
