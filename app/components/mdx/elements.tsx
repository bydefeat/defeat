import type { MDXComponents } from 'mdx/types';
import type { ComponentProps } from 'react';
import { Faq, FaqItem, Highlight, Highlights, Module, Modules, Note, Shot, Stack } from './blocks';

export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const text = (n: unknown): string => (typeof n === 'string' ? n : Array.isArray(n) ? n.map(text).join('') : n && typeof n === 'object' && 'props' in n ? text((n as { props: { children?: unknown } }).props.children) : '');

export const mdxComponents: MDXComponents = {
  h2: ({ children }) => (
    <h2 id={slugify(text(children))} data-toc className="mt-16 scroll-mt-28 text-3xl font-semibold tracking-tight text-balance font-stretch-125% first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 id={slugify(text(children))} className="mt-10 flex scroll-mt-28 items-center gap-2.5 text-xl font-semibold tracking-tight">
      <span className="h-4 w-1 rounded-full bg-[#e72023]" />
      {children}
    </h3>
  ),
  p: (props) => <p className="mt-4 text-[16px] leading-[1.75] text-(--fg)/70" {...props} />,
  strong: (props) => <strong className="font-semibold text-(--fg)" {...props} />,
  a: ({ href = '', ...props }: ComponentProps<'a'>) => (
    <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className="font-medium text-[#e72023] underline decoration-[#e72023]/30 underline-offset-4 transition hover:decoration-[#e72023]" {...props} />
  ),
  ul: (props) => <ul className="mt-5 grid gap-2.5" {...props} />,
  ol: (props) => <ol className="mt-5 grid gap-3 [counter-reset:step]" {...props} />,
  li: ({ children }) => (
    <li className="relative pl-8 text-[16px] leading-[1.7] text-(--fg)/70 [ol>&]:pl-11 [ol>&]:[counter-increment:step] [ol>&]:before:absolute [ol>&]:before:top-0 [ol>&]:before:left-0 [ol>&]:before:grid [ol>&]:before:size-7 [ol>&]:before:place-items-center [ol>&]:before:rounded-full [ol>&]:before:bg-[#e72023]/12 [ol>&]:before:text-[13px] [ol>&]:before:font-semibold [ol>&]:before:text-[#e72023] [ol>&]:before:content-[counter(step)] [ul>&]:before:absolute [ul>&]:before:top-[0.65em] [ul>&]:before:left-2 [ul>&]:before:size-1.5 [ul>&]:before:rounded-full [ul>&]:before:bg-[#e72023]">
      {children}
    </li>
  ),
  hr: () => <hr className="my-12 border-(--edge)" />,
  code: (props) => <code className="rounded-md bg-(--fg)/[0.06] px-1.5 py-0.5 font-mono text-[0.9em]" {...props} />,
  blockquote: ({ children }) => <Note>{children}</Note>,
  table: (props) => (
    <div className="my-6 overflow-x-auto rounded-2xl shadow-[0_0_0_1px_var(--edge)]">
      <table className="w-full text-left text-sm [&_td]:border-t [&_td]:border-(--edge) [&_td]:px-4 [&_td]:py-3 [&_th]:bg-(--fg)/[0.04] [&_th]:px-4 [&_th]:py-3 [&_th]:font-semibold" {...props} />
    </div>
  ),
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
