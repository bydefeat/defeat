import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@defeat/ui/components/accordion";
import { Alert, AlertDescription } from "@defeat/ui/components/alert";
import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@defeat/ui/components/dialog";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { CloseIcon } from "~/components/icons";
import { LOGOS } from "~/config/tech";
import { FOCUS } from "~/features/hero/hero";

export function Highlights({ children }: { children: ReactNode }) {
  return <div className="not-prose my-8 grid gap-3 sm:grid-cols-2">{children}</div>;
}

export function Highlight({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="relative gap-0 rounded-3xl bg-white/[0.03] p-5 text-base ring-white/10">
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_100%_0%,rgb(255_255_255/0.07),transparent_70%)]" />
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg bg-gradient-to-b from-white/[0.09] to-white/[0.02] ring-1 ring-white/10">
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3.5 8.5 3 3 6-7" />
        </svg>
      </span>
      <p className="relative mt-4 font-semibold text-white">{title}</p>
      <p className="relative mt-1 text-[15px] leading-relaxed text-pretty text-white/60">{children}</p>
    </Card>
  );
}

export function Modules({ children }: { children: ReactNode }) {
  return <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">{children}</div>;
}

export function Module({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <Card className={`gap-0 rounded-3xl bg-white/[0.03] p-5 text-base ring-white/10 ${wide ? "sm:col-span-2" : ""}`}>
      <p className="flex items-center gap-2.5 font-semibold text-white">
        <span aria-hidden className="size-1.5 -skew-x-[14deg] bg-white shadow-[0_0_8px_#fff]" />
        {title}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-pretty text-white/60">{children}</p>
    </Card>
  );
}

export function Faq({ children }: { children: ReactNode }) {
  return (
    <Card className="not-prose my-6 gap-0 rounded-3xl bg-white/[0.03] py-0 ring-white/10">
      <Accordion type="multiple" className="motion-reduce:**:data-[slot=accordion-content]:animate-none">
        {children}
      </Accordion>
    </Card>
  );
}

export function FaqItem({ q, children }: { q: string; children: ReactNode }) {
  return (
    <AccordionItem value={q} className="border-white/[0.08]">
      <AccordionTrigger className={`${FOCUS} items-center gap-6 rounded-none border-0 px-5 py-4 text-[15px] text-white transition-colors hover:bg-white/[0.03] hover:no-underline **:data-[slot=accordion-trigger-icon]:text-white/45`}>
        {q}
      </AccordionTrigger>
      <AccordionContent className="px-5 pb-5 text-[15px] leading-relaxed text-white/60 [&_a]:font-medium [&_a]:text-white [&_a]:underline-offset-4">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <Alert role="note" className="not-prose my-8 flex gap-3 rounded-2xl border-0 bg-white/[0.04] p-5 ring-1 ring-white/15">
      <span aria-hidden className="mt-2 h-3 w-1 shrink-0 -skew-x-[14deg] bg-white" />
      <AlertDescription className="text-[15px] leading-relaxed text-pretty text-white/75 [&_a]:text-white [&_a]:underline-offset-4">{children}</AlertDescription>
    </Alert>
  );
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9#+]/g, "");

/** `<Stack items="React, Go, Astro" />`: names with a logo in config/tech show it. */
export function Stack({ items }: { items: string }) {
  return (
    <ul className="not-prose my-6 flex flex-wrap gap-2">
      {items.split(",").map((raw) => {
        const name = raw.trim();
        // "Next.js 16" → "Next.js": versions are not part of the logo name.
        const key = norm(name.replace(/\s+v?\d[\d.]*$/i, ""));
        const tech = LOGOS.find(([, n]) => norm(n) === key);
        return (
          <Badge key={name} asChild variant="secondary" className="h-9 gap-2 rounded-full border-0 bg-white/[0.04] pr-3.5 pl-2 text-sm text-white/85 ring-1 ring-white/10">
            <li>
              {tech ? (
                <img src={`/tech/${tech[0]}.svg`} alt="" width={20} height={20} loading="lazy" className="size-5 object-contain" />
              ) : (
                <span aria-hidden className="grid size-5 place-items-center rounded-full bg-white/10 text-[10px] font-semibold">
                  {name[0]}
                </span>
              )}
              {name}
            </li>
          </Badge>
        );
      })}
    </ul>
  );
}

/** Screenshot that opens full size in a lightbox; clicking the backdrop closes it. */
export function Shot({ src, alt }: { src: string; alt: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <figure className="not-prose my-8">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className={`${FOCUS} block w-full cursor-zoom-in overflow-hidden rounded-3xl bg-white/[0.03] p-1.5 ring-1 ring-white/10`}>
          <img src={src} alt={alt} loading="lazy" decoding="async" className="w-full rounded-[18px]" />
        </DialogTrigger>
        {/* Full-screen content doubles as the backdrop, matching the old native <dialog>. */}
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
          className="inset-0 h-full w-full max-w-none translate-x-0 translate-y-0 place-items-center rounded-none bg-black/85 p-4 ring-0 backdrop-blur-sm sm:max-w-none"
          data-lenis-prevent
        >
          <DialogTitle className="sr-only">{alt}</DialogTitle>
          <div className="relative">
            <img src={src} alt={alt} className="max-h-[90vh] max-w-[min(1400px,94vw)] rounded-2xl object-contain" />
            <DialogClose asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("common.close")}
                className={`${FOCUS} absolute top-2 right-2 size-10 rounded-full bg-black/70 text-white ring-1 ring-white/15 backdrop-blur hover:bg-black/70 hover:text-white dark:hover:bg-black/70`}
              >
                <CloseIcon className="size-4" />
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
      <figcaption className="mt-3 text-center text-sm text-white/50">{alt}</figcaption>
    </figure>
  );
}
