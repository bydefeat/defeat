import { Separator } from "@defeat/ui/components/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@defeat/ui/components/table";
import type { MDXComponents } from "mdx/types";
import { Link } from "~/components/link";
import type { ComponentProps, ReactNode } from "react";
import { Faq, FaqItem, Highlight, Highlights, Module, Modules, Note, Shot, Stack } from "~/features/mdx/blocks";

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

const text = (n: unknown): string =>
  typeof n === "string"
    ? n
    : Array.isArray(n)
      ? n.map(text).join("")
      : n && typeof n === "object" && "props" in n
        ? text((n as { props: { children?: unknown } }).props.children)
        : "";

const LINK =
  "rounded-sm font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors outline-none hover:decoration-white focus-visible:ring-2 focus-visible:ring-white/60";

export const mdxComponents: MDXComponents = {
  h2: ({ children }) => (
    <h2
      id={slugify(text(children))}
      data-toc
      className="mt-20 scroll-mt-28 text-3xl font-semibold tracking-tight text-balance text-white first:mt-0 sm:text-4xl"
    >
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3
      id={slugify(text(children))}
      className="mt-10 flex scroll-mt-28 items-center gap-2.5 text-xl font-semibold tracking-tight text-white"
    >
      <span aria-hidden className="h-4 w-1 -skew-x-[14deg] bg-white" />
      {children}
    </h3>
  ),
  p: (props) => <p className="mt-4 text-base leading-[1.75] text-pretty text-white/65" {...props} />,
  strong: (props) => <strong className="font-semibold text-white" {...props} />,
  a: ({ href = "", ...props }: ComponentProps<"a">) =>
    href.startsWith("/") ? (
      <Link to={href} className={LINK} {...props} />
    ) : (
      <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })} className={LINK} {...props} />
    ),
  ul: (props) => <ul className="mt-5 grid gap-2.5" {...props} />,
  ol: (props) => <ol className="mt-6 grid gap-3 [counter-reset:step]" {...props} />,
  li: ({ children }) => (
    <li className="relative pl-7 text-base leading-[1.7] text-white/65 [ol>&]:min-h-9 [ol>&]:rounded-2xl [ol>&]:bg-white/[0.03] [ol>&]:py-3.5 [ol>&]:pr-4 [ol>&]:pl-14 [ol>&]:ring-1 [ol>&]:ring-white/10 [ol>&]:[counter-increment:step] [ol>&]:before:absolute [ol>&]:before:top-3 [ol>&]:before:left-3.5 [ol>&]:before:grid [ol>&]:before:size-7 [ol>&]:before:place-items-center [ol>&]:before:rounded-lg [ol>&]:before:bg-white/[0.08] [ol>&]:before:text-[13px] [ol>&]:before:font-semibold [ol>&]:before:text-white [ol>&]:before:tabular-nums [ol>&]:before:content-[counter(step,decimal-leading-zero)] [ul>&]:before:absolute [ul>&]:before:top-[0.62em] [ul>&]:before:left-1.5 [ul>&]:before:size-1.5 [ul>&]:before:-skew-x-[14deg] [ul>&]:before:bg-white/70">
      {children}
    </li>
  ),
  hr: () => <Separator className="my-12 bg-white/10" />,
  code: (props) => <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[0.9em]" {...props} />,
  blockquote: ({ children }) => <Note>{children}</Note>,
  table: (props) => (
    <div className="my-6 overflow-hidden rounded-2xl ring-1 ring-white/10">
      <Table className="text-left text-white/70" {...props} />
    </div>
  ),
  thead: (props) => <TableHeader {...props} />,
  tbody: (props) => <TableBody {...props} />,
  tr: (props) => <TableRow className="border-white/10 hover:bg-transparent" {...props} />,
  th: (props) => <TableHead className="h-auto bg-white/[0.04] px-4 py-3 font-semibold whitespace-normal text-white" {...props} />,
  td: (props) => <TableCell className="px-4 py-3 whitespace-normal" {...props} />,
  Highlights,
  Highlight,
  Modules,
  Module,
  Shot,
  Faq,
  FaqItem,
  Note,
  Stack,
};

export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div data-prose className={`min-w-0 ${className}`}>
      {children}
    </div>
  );
}
