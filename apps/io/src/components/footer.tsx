import { BrandMark, BrandWordmark } from "@defeat/ui/components/brand";
import { Button } from "@defeat/ui/components/button";
import { FooterDrawing } from "@defeat/ui/components/footer-drawing";
import { ChannelIcon, GithubIcon, TelegramIcon, ZaloIcon } from "@defeat/ui/components/icons";
import { ArrowUpRight, Envelope, Phone } from "defeat-icons-react";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { Link } from "react-router";
import { contact, urls } from "~/config/site";
import { catalog, latest } from "~/lib/catalog";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const LINK =
  "group inline-flex w-fit items-center gap-2.5 rounded-sm text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring";
const ICON = "size-4 shrink-0";

const RESOURCES = [
  { text: "Trang chủ DEFEAT", url: urls.main },
  { text: "Trung tâm trợ giúp", url: urls.help },
  { text: "Tài liệu kỹ thuật", url: urls.docs },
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
      <ArrowUpRight className="size-3 opacity-40 transition-[opacity,translate] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
    </a>
  );
}

export function Footer({ entries }: { entries: Record<string, string> }) {
  return (
    <footer className="relative mt-auto overflow-hidden border-t bg-fd-background">
      <div className="mx-auto grid w-full max-w-360 gap-12 px-4 pt-16 pb-14 sm:grid-cols-3 sm:px-6 md:pt-20 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-10 lg:px-8">
        <div className="flex flex-col gap-5 sm:col-span-3 lg:col-span-1">
          <Link to="/" aria-label="DEFEAT IO" className="inline-flex w-fit items-center gap-2.5 text-fd-foreground">
            <BrandMark className="h-7 w-auto" />
            <BrandWordmark className="h-4 w-auto" />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-pretty text-fd-muted-foreground">
            Hạ tầng, kiến trúc và quy trình phía sau các sản phẩm DEFEAT, kèm lịch sử từng phiên bản.
          </p>
        </div>

        <Column title="Hạ tầng">
          {catalog.map((i) => (
            <li key={i.slug}>
              <Link to={entries[`${i.slug}/${latest(i)?.slug}`] ?? "/"} className={LINK}>
                {i.title}
                <span className="font-mono text-xs text-fd-muted-foreground/60 tabular-nums">{latest(i)?.title}</span>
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
              <Envelope className={ICON} />
              {contact.email}
            </a>
          </li>
          <li>
            <a href={`tel:${contact.tel}`} className={`${LINK} tabular-nums`}>
              <Phone className={ICON} />
              {contact.phone}
            </a>
          </li>
          <li>
            <External href={`${urls.main}/contact`}>Gửi yêu cầu hỗ trợ</External>
          </li>
        </Column>
      </div>

      <div className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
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
