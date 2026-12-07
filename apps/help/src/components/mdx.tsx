import type { MDXComponents } from "mdx/types";
import { isValidElement, type ReactNode } from "react";
import { contact, links } from "~/config/site";
import { slugify } from "~/lib/help";

const text = (n: ReactNode): string =>
  typeof n === "string" || typeof n === "number"
    ? String(n)
    : Array.isArray(n)
      ? n.map(text).join("")
      : isValidElement<{ children?: ReactNode }>(n)
        ? text(n.props.children)
        : "";

const A = "font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white";

// shortcut: duplicate heading texts on one page get duplicate ids; add a counter if articles need repeated headings.
const base = {
  h1: (p) => <h1 className="text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl" {...p} />,
  h2: (p) => <h2 id={slugify(text(p.children))} className="mt-12 scroll-mt-24 text-xl font-semibold tracking-tight text-white" {...p} />,
  h3: (p) => <h3 id={slugify(text(p.children))} className="mt-8 scroll-mt-24 text-lg font-semibold text-white" {...p} />,
  p: (p) => <p className="mt-4 leading-7 text-white/70" {...p} />,
  a: (p) => <a className={A} {...p} />,
  strong: (p) => <strong className="font-semibold text-white" {...p} />,
  ul: (p) => <ul className="mt-4 list-disc space-y-2 pl-6 text-white/70 marker:text-white/30" {...p} />,
  ol: (p) => <ol className="mt-4 list-decimal space-y-2 pl-6 text-white/70 marker:text-white/40" {...p} />,
  li: (p) => <li className="pl-1 leading-7" {...p} />,
  blockquote: (p) => (
    <blockquote className="mt-6 rounded-2xl bg-white/[0.04] px-5 py-1 pb-4 text-white/70 ring-1 ring-white/10 [&>p]:text-sm" {...p} />
  ),
  hr: (p) => <hr className="my-10 border-white/10" {...p} />,
  code: (p) => <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 text-[0.875em] text-white" {...p} />,
  pre: (p) => (
    <pre className="mt-4 overflow-x-auto rounded-2xl bg-white/[0.04] p-4 text-sm ring-1 ring-white/10 [&_code]:bg-transparent [&_code]:p-0" {...p} />
  ),
  table: (p) => (
    <div className="mt-6 overflow-x-auto rounded-2xl ring-1 ring-white/10">
      <table className="w-full text-sm" {...p} />
    </div>
  ),
  th: (p) => <th className="border-b border-white/10 bg-white/[0.03] px-4 py-2.5 text-left font-semibold text-white" {...p} />,
  td: (p) => <td className="border-b border-white/5 px-4 py-2.5 text-white/70" {...p} />,
  img: (p) => <img className="mt-6 rounded-2xl ring-1 ring-white/10" {...p} />,
} satisfies MDXComponents;

const ContactLink = ({ children }: { children: ReactNode }) => <base.a href={links.contact}>{children}</base.a>;

// Shown at the top of draft articles: `<Placeholder />`.
const Placeholder = () => (
  <base.blockquote>
    <base.p>
      <base.strong>Bài viết mẫu.</base.strong> Nội dung đang được soạn, chưa phải hướng dẫn chính thức. Cần hỗ trợ ngay, hãy{" "}
      <ContactLink>liên hệ DEFEAT</ContactLink>.
    </base.p>
  </base.blockquote>
);

const CHANNELS = [
  ["Email", contact.email, `mailto:${contact.email}`],
  ["Điện thoại", contact.phone, `tel:${contact.tel}`],
  ["Zalo", contact.phone, contact.zalo],
  ["Telegram", contact.telegramHandle, contact.telegram],
] as const;

const ContactTable = () => (
  <base.table>
    <thead>
      <tr>
        <base.th>Kênh</base.th>
        <base.th>Thông tin</base.th>
      </tr>
    </thead>
    <tbody>
      {CHANNELS.map(([label, value, href]) => (
        <tr key={label}>
          <base.td>{label}</base.td>
          <base.td>
            <base.a href={href}>{value}</base.a>
          </base.td>
        </tr>
      ))}
    </tbody>
  </base.table>
);

export const mdxComponents: MDXComponents = { ...base, ContactLink, Placeholder, ContactTable };
