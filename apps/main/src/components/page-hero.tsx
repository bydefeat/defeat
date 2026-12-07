import type { ReactNode } from "react";

export function PageHero({ eyebrow, title, desc, children }: { eyebrow: string; title: string; desc: string; children?: ReactNode }) {
  return (
    <section className="relative mx-auto max-w-6xl px-5 pt-36 pb-14 sm:pt-44">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-[34rem] w-screen -translate-x-1/2 bg-[radial-gradient(45%_50%_at_35%_30%,rgb(255_255_255/0.08),transparent_70%)]"
      />
      <p className="flex items-center gap-3 text-sm font-medium text-white/50">
        <span aria-hidden className="size-1.5 -skew-x-[14deg] bg-white shadow-[0_0_8px_#fff]" />
        {eyebrow}
      </p>
      <h1 className="mt-5 max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-6xl">{title}</h1>
      <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-pretty text-white/55 sm:text-lg">{desc}</p>
      {children}
    </section>
  );
}
