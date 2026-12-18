import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@defeat/ui/components/accordion";
import { Accordion as FdAccordion, Accordions } from "fumadocs-ui/components/accordion";
import { ImageZoom } from "fumadocs-ui/components/image-zoom";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { flowIcon, type FlowIcon } from "@defeat/ui/lib/flow-icons";
import { Tab, Tabs as FdTabs, TabsList, TabsTrigger } from "fumadocs-ui/components/tabs";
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

const TAB_ICONS: Record<string, FlowIcon> = { bun: "bun", npm: "npm", pnpm: "pnpm", deno: "deno", node: "nodejs" };

function Tabs({ items, children }: { items: string[]; children: ReactNode }) {
  return (
    <FdTabs defaultValue={items[0]}>
      <TabsList>
        {items.map((item) => (
          <TabsTrigger key={item} value={item}>
            {TAB_ICONS[item] && <img src={flowIcon(TAB_ICONS[item])} alt="" width={16} height={16} className="not-prose m-0 size-4 shrink-0 object-contain" />}
            {item}
          </TabsTrigger>
        ))}
      </TabsList>
      {children}
    </FdTabs>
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

function Shot({ name, alt, width, height, caption }: { name: string; alt: string; width: number; height: number; caption?: string }) {
  const image = (theme: "light" | "dark") => (
    <ImageZoom
      src={`/docs/defeat-studio/${name}-${theme}.webp`}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className="m-0 h-auto max-w-full rounded-xl border"
    />
  );
  return (
    <figure className="not-prose my-6 flex flex-col items-center">
      <span className="block max-w-full dark:hidden">{image("light")}</span>
      <span className="hidden max-w-full dark:block">{image("dark")}</span>
      {caption && <figcaption className="mt-2 text-center text-sm text-fd-muted-foreground">{caption}</figcaption>}
    </figure>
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
    Shot,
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
