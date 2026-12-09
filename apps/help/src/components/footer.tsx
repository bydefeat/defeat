import { BrandMark, BrandWordmark } from "@defeat/ui/components/brand";
import { Button } from "@defeat/ui/components/button";
import { ArrowIcon, ChannelIcon, GithubIcon, MailIcon, PhoneIcon, TelegramIcon, ZaloIcon } from "@defeat/ui/components/icons";
import { Separator } from "@defeat/ui/components/separator";
import { URLS } from "@defeat/ui/lib/brand";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { Link } from "react-router";
import { FooterDrawing } from "~/components/footer-drawing";
import { contact, links } from "~/config/site";

type Product = { name: string; url: string; count?: number };
type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const LINK =
  "group inline-flex w-fit items-center gap-2.5 rounded-sm text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring";
const ICON = "size-4 shrink-0";

const RESOURCES = [
  { text: "Trang chủ DEFEAT", url: links.home },
  { text: "Tài liệu kỹ thuật", url: URLS.docs },
  { text: "Kênh tin tức", url: contact.news },
];

const SOCIAL: { label: string; url: string; icon: Icon }[] = [
  { label: "Zalo", url: contact.zalo, icon: ZaloIcon },
  { label: "Telegram", url: contact.telegram, icon: TelegramIcon },
  { label: "Kênh tin tức Telegram", url: contact.news, icon: ChannelIcon },
  { label: "GitHub", url: contact.github, icon: GithubIcon },
];

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title}>
      <p className="font-mono text-xs tracking-wider text-fd-muted-foreground/70 uppercase">{title}</p>
      <ul className="mt-5 flex flex-col gap-3.5">{children}</ul>
    </nav>
  );
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={LINK}>
      {children}
      <ArrowIcon className="size-3 opacity-40 transition-[opacity,translate] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
    </a>
  );
}

export function Footer({ products = [] }: { products?: Product[] }) {
  return (
    <footer className="relative mt-auto overflow-hidden border-t bg-fd-background">
      <div className="mx-auto grid w-full max-w-(--fd-layout-width) gap-12 px-4 pt-16 pb-14 sm:grid-cols-3 md:px-6 md:pt-20 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-10">
        <div className="flex flex-col gap-5 sm:col-span-3 lg:col-span-1">
          <Link to="/" aria-label="DEFEAT Trợ giúp" className="inline-flex w-fit items-center gap-2.5 text-fd-foreground">
            <BrandMark className="h-7 w-auto" />
            <BrandWordmark className="h-4 w-auto" />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-pretty text-fd-muted-foreground">
            Hướng dẫn cài đặt, cấu hình và vận hành sản phẩm DEFEAT, viết cho người quản trị website.
          </p>
        </div>

        <Column title="Sản phẩm">
          {products.map((p) => (
            <li key={p.url}>
              <Link to={p.url} className={LINK}>
                {p.name}
                {p.count !== undefined && <span className="font-mono text-xs text-fd-muted-foreground/60 tabular-nums">{p.count}</span>}
              </Link>
            </li>
          ))}
        </Column>

        <Column title="Tài nguyên">
          {RESOURCES.map((l) => (
            <li key={l.url}>
              <External href={l.url}>{l.text}</External>
            </li>
          ))}
        </Column>

        <Column title="Liên hệ">
          <li>
            <a href={`mailto:${contact.email}`} className={LINK}>
              <MailIcon className={ICON} />
              {contact.email}
            </a>
          </li>
          <li>
            <a href={`tel:${contact.tel}`} className={`${LINK} tabular-nums`}>
              <PhoneIcon className={ICON} />
              {contact.phone}
            </a>
          </li>
          <li>
            <External href={links.contact}>Gửi yêu cầu hỗ trợ</External>
          </li>
        </Column>
      </div>

      <div className="mx-auto w-full max-w-(--fd-layout-width) px-4 md:px-6">
        <Separator className="bg-fd-border" />
        <div className="flex flex-col-reverse gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-fd-muted-foreground">© {new Date().getFullYear()} DEFEAT. Bảo lưu mọi quyền.</p>
          <ul className="flex items-center gap-2">
            {SOCIAL.map(({ label, url, icon: Icon }) => (
              <li key={url}>
                <Button
                  asChild
                  variant="outline"
                  size="icon"
                  className="size-9 rounded-md bg-fd-background text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
                >
                  <a href={url} target="_blank" rel="noopener" aria-label={label} title={label}>
                    <Icon className="size-4.5" />
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <FooterDrawing />
    </footer>
  );
}
