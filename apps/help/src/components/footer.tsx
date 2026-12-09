import { BrandMark, BrandWordmark } from "@defeat/ui/components/brand";
import { Separator } from "@defeat/ui/components/separator";
import { host, URLS } from "@defeat/ui/lib/brand";
import { ArrowUpRightIcon, MailIcon, PhoneIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { contact, links } from "~/config/site";

const ITEM =
  "inline-flex w-fit items-center gap-2.5 rounded-sm text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground";

const SOCIAL = [
  { text: "Zalo", url: contact.zalo, icon: "zalo" },
  { text: "Telegram", url: contact.telegram, icon: "telegram" },
  { text: "Telegram Channel", url: contact.news, icon: "telegram" },
  { text: "GitHub", url: contact.github, icon: "github" },
];

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title}>
      <p className="text-xs font-medium text-fd-muted-foreground/70">{title}</p>
      <ul className="mt-5 flex flex-col gap-3">{children}</ul>
    </nav>
  );
}

export function Footer({ products = [] }: { products?: { name: string; url: string }[] }) {
  return (
    <footer className="relative mt-auto overflow-hidden border-t bg-fd-card">
      <div className="mx-auto grid w-full max-w-(--fd-layout-width) gap-12 px-4 pt-16 pb-12 sm:grid-cols-2 md:px-6 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-10">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" aria-label="DEFEAT Trợ giúp" className="inline-flex items-center gap-2.5 text-fd-foreground">
            <BrandMark className="h-7 w-auto" />
            <BrandWordmark className="h-4 w-auto" />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-pretty text-fd-muted-foreground">
            Hướng dẫn cài đặt, cấu hình và vận hành sản phẩm DEFEAT. Cần người hỗ trợ trực tiếp? Gửi email hoặc gọi cho chúng tôi.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex w-fit items-center gap-2 text-lg font-semibold tracking-tight hover:text-fd-muted-foreground"
            >
              <MailIcon className="size-4" />
              {contact.email}
            </a>
            <a href={`tel:${contact.tel}`} className={`${ITEM} tabular-nums`}>
              <PhoneIcon className="size-3.5" />
              {contact.phone}
            </a>
          </div>
        </div>

        <Column title="Sản phẩm">
          {products.map((p) => (
            <li key={p.url}>
              <Link to={p.url} className={ITEM}>
                {p.name}
              </Link>
            </li>
          ))}
        </Column>

        <Column title="DEFEAT">
          {[
            { text: host(URLS.main), url: links.home },
            { text: "Liên hệ hỗ trợ", url: links.contact },
            { text: host(URLS.docs), url: URLS.docs },
          ].map((l) => (
            <li key={l.url}>
              <a href={l.url} className={`${ITEM} group`}>
                {l.text}
                <ArrowUpRightIcon className="size-3.5 opacity-0 transition-opacity group-hover:opacity-60" />
              </a>
            </li>
          ))}
        </Column>

        <Column title="Kết nối">
          {SOCIAL.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener" className={ITEM}>
                <img
                  src={`/tech/${s.icon}.svg`}
                  alt=""
                  width={14}
                  height={14}
                  className={`size-3.5 ${s.icon === "github" ? "dark:invert" : ""}`}
                />
                {s.text}
              </a>
            </li>
          ))}
        </Column>
      </div>

      <div className="mx-auto w-full max-w-(--fd-layout-width) px-4 md:px-6">
        <Separator className="bg-fd-border" />
        <div className="flex flex-col gap-2 py-6 text-xs text-fd-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} DEFEAT. Bảo lưu mọi quyền.</p>
          <p>{host(URLS.help)}</p>
        </div>
      </div>

      <BrandWordmark
        aria-hidden
        className="pointer-events-none mx-auto -mb-[2.5%] block h-auto w-full max-w-(--fd-layout-width) px-4 text-fd-foreground/[0.04] md:px-6"
      />
    </footer>
  );
}
