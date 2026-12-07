import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@defeat/ui/components/accordion";
import { Alert, AlertDescription, AlertTitle } from "@defeat/ui/components/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@defeat/ui/components/table";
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
  return { ...defaultMdxComponents, ContactLink, Placeholder, ContactTable, Faq, FaqItem, ...components } satisfies MDXComponents;
}

declare global {
  type MDXProvidedComponents = ReturnType<typeof useMDXComponents>;
}
