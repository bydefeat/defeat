import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@defeat/ui/components/accordion";
import { Alert, AlertDescription, AlertTitle } from "@defeat/ui/components/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@defeat/ui/components/table";
import { ImageZoom } from "fumadocs-ui/components/image-zoom";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";
import { contact, links } from "~/config/site";

function ContactLink({ children }: { children: ReactNode }) {
  return <a href={links.contact}>{children}</a>;
}

function Placeholder() {
  return (
    <Alert role="note" className="not-prose my-6">
      <AlertTitle>Bài viết mẫu</AlertTitle>
      <AlertDescription>
        <p>
          Nội dung đang được soạn, chưa phải hướng dẫn chính thức. Cần hỗ trợ ngay, hãy{" "}
          <a href={links.contact} className="font-medium text-fd-foreground underline underline-offset-4">
            liên hệ DEFEAT
          </a>
          .
        </p>
      </AlertDescription>
    </Alert>
  );
}

const CHANNELS = [
  ["Email", contact.email, `mailto:${contact.email}`],
  ["Điện thoại", contact.phone, `tel:${contact.tel}`],
  ["Zalo", contact.phone, contact.zalo],
  ["Telegram", contact.telegramHandle, contact.telegram],
] as const;

function ContactTable() {
  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Kênh</TableHead>
            <TableHead>Thông tin</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {CHANNELS.map(([label, value, href]) => (
            <TableRow key={label}>
              <TableCell>{label}</TableCell>
              <TableCell>
                <a href={href} className="font-medium underline underline-offset-4">
                  {value}
                </a>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const SHOTS = import.meta.glob<string>("../../shots/*.webp", { eager: true, import: "default", query: "?url" });

const DARK_GLYPH = new Set([
  "codex",
  "openai",
  "github",
  "ai-xai",
  "pay-zen",
  "mail-resend",
  "ai-openai",
  "ai-openrouter",
  "android",
  "apple",
  "storage-spaces.png",
  "pay-moneymotion",
]);
const LIGHT_GLYPH = new Set([
  "ai-cursor",
  "ai-github-copilot",
  "astro",
  "aws",
  "better-auth",
  "deno",
  "drizzle-orm",
  "model-context-protocol",
]);
const TECH_IMG = "not-prose m-0 me-1.5 inline-block size-[1.1em] align-[-0.2em] object-contain";
const tone = (i: string) =>
  DARK_GLYPH.has(i) ? "dark:invert dark:hue-rotate-180" : LIGHT_GLYPH.has(i) ? "invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0" : "";

function Tech({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <span className="whitespace-nowrap">
      {icon.split(" ").map((i) => (
        <img key={i} src={`/tech/${i.includes(".") ? i : `${i}.svg`}`} alt="" width={18} height={18} className={`${TECH_IMG} ${tone(i)}`} />
      ))}
      {children}
    </span>
  );
}

function Shot({ name, caption }: { name: string; caption: string }) {
  const src = SHOTS[`../../shots/${name}.webp`];
  if (!src) return null;
  return (
    <figure className="not-prose my-6">
      <ImageZoom src={src} alt={caption} caption={caption} loading="lazy" className="w-full cursor-zoom-in rounded-xl border" />
      <figcaption className="mt-2 text-center text-sm text-fd-muted-foreground">{caption}</figcaption>
    </figure>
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
    ContactLink,
    Placeholder,
    ContactTable,
    Faq,
    FaqItem,
    Shot,
    Tech,
    ...components,
  } satisfies MDXComponents;
}

declare global {
  type MDXProvidedComponents = ReturnType<typeof useMDXComponents>;
}
