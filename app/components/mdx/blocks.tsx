import { CaretDownIcon, CheckIcon, InfoIcon, MagnifyingGlassPlusIcon, XIcon } from '@phosphor-icons/react';
import { useRef, type ReactNode } from 'react';
import { TECH } from '../../i18n';
import { StackLogo } from '../StackLogo';
import { Logo } from '../TechSection';

const CARD = 'rounded-[22px] bg-(--island) [box-shadow:var(--card-shadow)]';

export function Highlights({ children }: { children: ReactNode }) {
  return <div className="not-prose my-8 grid gap-3 sm:grid-cols-2">{children}</div>;
}

export function Highlight({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={`${CARD} relative overflow-hidden p-5`}>
      <span aria-hidden className="absolute -top-10 -right-10 size-28 rounded-full bg-[#e72023]/10 blur-2xl" />
      <span className="gloss grid size-8 place-items-center rounded-xl text-white">
        <CheckIcon weight="bold" className="size-4" />
      </span>
      <p className="mt-4 font-semibold text-[#e72023]">{title}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-(--fg)/60">{children}</p>
    </div>
  );
}

export function Modules({ children }: { children: ReactNode }) {
  return <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">{children}</div>;
}

export function Module({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`${CARD} p-5 ${wide ? 'sm:col-span-2' : ''}`}>
      <p className="flex items-center gap-2 font-semibold">
        <span className="size-1.5 rounded-full bg-[#e72023]" />
        {title}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-(--fg)/60">{children}</p>
    </div>
  );
}

export function Shot({ src, alt }: { src: string; alt: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  return (
    <figure className="not-prose my-8">
      <button
        type="button"
        onClick={() => {
          const d = dlg.current!;
          d.showModal();
          d.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.2,0.8,0.2,1)' });
        }}
        className="group relative block w-full overflow-hidden rounded-[22px] bg-(--island) p-1.5 [box-shadow:var(--card-shadow)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e72023]"
      >
        <img src={src} alt={alt} loading="lazy" decoding="async" className="w-full rounded-[17px] transition-transform duration-700 ease-(--ease-spring) group-hover:scale-[1.01]" />
        <span className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
          <MagnifyingGlassPlusIcon weight="bold" className="size-4" />
        </span>
      </button>
      <figcaption className="mt-3 text-center text-sm text-(--fg)/50">{alt}</figcaption>
      <dialog
        ref={dlg}
        onClick={(e) => e.target === e.currentTarget && dlg.current?.close()}
        className="m-auto max-h-none max-w-none bg-transparent p-4 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
        data-lenis-prevent
      >
        <img src={src} alt={alt} className="max-h-[90vh] max-w-[min(1400px,94vw)] rounded-2xl object-contain" />
        <button type="button" aria-label="Close" onClick={() => dlg.current?.close()} className="absolute top-6 right-6 grid size-10 place-items-center rounded-full bg-black/70 text-white shadow-lg backdrop-blur hover:bg-black/85">
          <XIcon weight="bold" className="size-4" />
        </button>
      </dialog>
    </figure>
  );
}

export function Faq({ children }: { children: ReactNode }) {
  return <div className={`not-prose my-6 divide-y divide-(--edge) overflow-hidden ${CARD}`}>{children}</div>;
}

export function FaqItem({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 transition-colors hover:bg-(--fg)/[0.03] [&::-webkit-details-marker]:hidden">
        <span className="text-[15px] font-medium">{q}</span>
        <CaretDownIcon weight="bold" className="size-4 shrink-0 text-(--fg)/45 transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-5 text-[15px] leading-relaxed text-(--fg)/60 [&_a]:font-medium [&_a]:text-[#e72023] [&_a]:underline [&_a]:underline-offset-4">{children}</div>
    </details>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className="not-prose my-8 flex gap-3 rounded-2xl bg-[#e72023]/[0.06] p-5 shadow-[inset_0_0_0_1px_rgb(231_32_35/0.18)]">
      <InfoIcon weight="fill" className="mt-0.5 size-5 shrink-0 text-[#e72023]" />
      <p className="text-[15px] leading-relaxed text-(--fg)/75">{children}</p>
    </aside>
  );
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9#+]/g, '');

export function Stack({ items }: { items: string }) {
  return (
    <ul className="not-prose my-6 flex flex-wrap gap-2">
      {items.split(',').map((raw) => {
        const name = raw.trim();
        const tech = TECH.find((t) => norm(t.name) === norm(name));
        return (
          <li key={name} className="flex items-center gap-2 rounded-full bg-(--island) py-1.5 pr-3.5 pl-2 text-sm font-medium [box-shadow:var(--card-shadow)]">
            {tech ? <Logo tech={tech} className="size-4" /> : <StackLogo name={name} className="size-4" />}
            {name}
          </li>
        );
      })}
    </ul>
  );
}
