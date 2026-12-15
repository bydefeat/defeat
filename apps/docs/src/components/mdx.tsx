import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@defeat/ui/components/accordion";
import { Accordion as FdAccordion, Accordions } from "fumadocs-ui/components/accordion";
import { ImageZoom } from "fumadocs-ui/components/image-zoom";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { TypeTable } from "fumadocs-ui/components/type-table";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";
import { techTone } from "~/lib/tone";

function Tech({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <span className="whitespace-nowrap">
      {icon.split(" ").map((i) => (
        <img
          key={i}
          src={`/tech/${i.includes(".") ? i : `${i}.svg`}`}
          alt=""
          width={18}
          height={18}
          className={`not-prose m-0 me-1.5 inline-block size-[1.1em] align-[-0.2em] object-contain ${techTone(i)}`}
        />
      ))}
      {children}
    </span>
  );
}

function Faq({ children }: { children: ReactNode }) {
  return (
    <Accordion type="multiple" className="not-prose my-6 rounded-xl border px-4">
      {children}
    </Accordion>
  );
}

function FaqItem({ q, children }: { q: string; children: ReactNode }) {
  return (
    <AccordionItem value={q}>
      <AccordionTrigger>{q}</AccordionTrigger>
      <AccordionContent className="text-fd-muted-foreground">{children}</AccordionContent>
    </AccordionItem>
  );
}

export function useMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    img: ImageZoom,
    Accordion: FdAccordion,
    Accordions,
    Faq,
    FaqItem,
    Step,
    Steps,
    Tab,
    Tabs,
    Tech,
    TypeTable,
    ...components,
  } satisfies MDXComponents;
}

declare global {
  type MDXProvidedComponents = ReturnType<typeof useMDXComponents>;
}
