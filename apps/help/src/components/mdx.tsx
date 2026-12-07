import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@defeat/ui/components/accordion";
import { Alert, AlertDescription, AlertTitle } from "@defeat/ui/components/alert";
import { Separator } from "@defeat/ui/components/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@defeat/ui/components/table";
import type { MDXComponents } from "mdx/types";
import { isValidElement, type ReactNode } from "react";
import { contact, links } from "~/config/site";
import { slugify } from "~/lib/search";

const text = (n: ReactNode): string =>
  typeof n === "string" || typeof n === "number"
    ? String(n)
    : Array.isArray(n)
      ? n.map(text).join("")
      : isValidElement<{ children?: ReactNode }>(n)
        ? text(n.props.children)
        : "";

const A = "font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white";

const base = {
  h1: (p) => <h2 id={slugify(text(p.children))} className="mt-12 scroll-mt-28 text-2xl font-semibold tracking-tight text-white" {...p} />,
  h2: (p) => <h2 id={slugify(text(p.children))} className="mt-12 scroll-mt-28 text-xl font-semibold tracking-tight text-white" {...p} />,
  h3: (p) => <h3 id={slugify(text(p.children))} className="mt-8 scroll-mt-28 text-lg font-semibold text-white" {...p} />,
  p: (p) => <p className="mt-4 leading-7 text-white/70" {...p} />,
  a: (p) => <a className={A} {...p} />,
  strong: (p) => <strong className="font-semibold text-white" {...p} />,
  ul: (p) => <ul className="mt-4 list-disc space-y-2 pl-6 text-white/70 marker:text-white/30" {...p} />,
  ol: (p) => <ol className="mt-4 list-decimal space-y-2 pl-6 text-white/70 marker:text-white/40" {...p} />,
  li: (p) => <li className="pl-1 leading-7" {...p} />,
  blockquote: (p) => (
    <blockquote className="mt-6 rounded-2xl bg-white/[0.04] px-5 py-1 pb-4 text-white/70 ring-1 ring-white/10 [&>p]:text-sm" {...p} />
  ),
  hr: () => <Separator className="my-10 bg-white/10" />,
  code: (p) => <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 text-[0.875em] text-white" {...p} />,
  pre: (p) => (
    <pre
      className="mt-4 overflow-x-auto rounded-2xl bg-white/[0.04] p-4 text-sm ring-1 ring-white/10 [&_code]:bg-transparent [&_code]:p-0"
      {...p}
    />
  ),
  table: (p) => (
    <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-white/10">
      <Table {...p} />
    </div>
  ),
  thead: (p) => <TableHeader className="bg-white/[0.03] [&_tr]:border-white/10" {...p} />,
  tbody: (p) => <TableBody {...p} />,
  tr: (p) => <TableRow className="border-white/5 hover:bg-transparent" {...p} />,
  th: (p) => <TableHead className="h-auto px-4 py-2.5 font-semibold whitespace-normal text-white" {...p} />,
  td: (p) => <TableCell className="px-4 py-2.5 whitespace-normal text-white/70" {...p} />,
  img: (p) => <img className="mt-6 rounded-2xl ring-1 ring-white/10" {...p} />,
} satisfies MDXComponents;

const ContactLink = ({ children }: { children: ReactNode }) => <base.a href={links.contact}>{children}</base.a>;

const Placeholder = () => (
  <Alert role="note" className="mt-6 rounded-2xl border-white/10 bg-white/[0.04] px-5 py-4 text-white">
    <AlertTitle className="font-semibold">Bài viết mẫu</AlertTitle>
    <AlertDescription className="text-white/60">
      <p>
        Nội dung đang được soạn, chưa phải hướng dẫn chính thức. Cần hỗ trợ ngay, hãy <ContactLink>liên hệ DEFEAT</ContactLink>.
      </p>
    </AlertDescription>
  </Alert>
);

const CHANNELS = [
  ["Email", contact.email, `mailto:${contact.email}`],
  ["Điện thoại", contact.phone, `tel:${contact.tel}`],
  ["Zalo", contact.phone, contact.zalo],
  ["Telegram", contact.telegramHandle, contact.telegram],
] as const;

const ContactTable = () => (
  <base.table>
    <base.thead>
      <base.tr>
        <base.th>Kênh</base.th>
        <base.th>Thông tin</base.th>
      </base.tr>
    </base.thead>
    <base.tbody>
      {CHANNELS.map(([label, value, href]) => (
        <base.tr key={label}>
          <base.td>{label}</base.td>
          <base.td>
            <base.a href={href}>{value}</base.a>
          </base.td>
        </base.tr>
      ))}
    </base.tbody>
  </base.table>
);

const Faq = ({ children }: { children: ReactNode }) => (
  <Accordion type="multiple" className="mt-6 rounded-2xl px-5 ring-1 ring-white/10">
    {children}
  </Accordion>
);

const FaqItem = ({ q, children }: { q: string; children: ReactNode }) => (
  <AccordionItem value={q} className="border-white/10">
    <AccordionTrigger className="text-left text-base font-medium text-white hover:no-underline">{q}</AccordionTrigger>
    <AccordionContent className="leading-7 text-white/70">{children}</AccordionContent>
  </AccordionItem>
);

export const mdxComponents: MDXComponents = { ...base, ContactLink, Placeholder, ContactTable, Faq, FaqItem };
