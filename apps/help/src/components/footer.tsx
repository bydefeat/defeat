import { BrandMark, BrandWordmark } from "@defeat/ui/components/brand";
import { Button } from "@defeat/ui/components/button";
import { Kbd } from "@defeat/ui/components/kbd";
import { Separator } from "@defeat/ui/components/separator";
import { URLS } from "@defeat/ui/lib/brand";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { ArrowUpRightIcon, LifeBuoyIcon, MailIcon, MegaphoneIcon, PhoneIcon, SearchIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { FooterDrawing } from "~/components/footer-drawing";
import { contact, links } from "~/config/site";

type Product = { name: string; url: string; count?: number; logo?: string };

const LINK =
  "group inline-flex w-fit items-center gap-2.5 rounded-sm text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring";

const ECOSYSTEM = [
  { text: "Trang chủ DEFEAT", url: links.home },
  { text: "Tài liệu kỹ thuật", url: URLS.docs },
];

const SOCIAL = [
  { label: "Zalo", url: contact.zalo, icon: "zalo" },
  { label: "Telegram", url: contact.telegram, icon: "telegram" },
  { label: "Kênh tin tức Telegram", url: contact.news, icon: "" },
  { label: "GitHub", url: contact.github, icon: "github" },
];

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title}>
      <p className="text-sm font-medium text-fd-foreground">{title}</p>
      <ul className="mt-5 flex flex-col gap-3.5">{children}</ul>
    </nav>
  );
}

function External() {
  return <ArrowUpRightIcon className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-70" />;
}

function FooterSearch() {
  const { setOpenSearch } = useSearchContext();
  return (
    <Button
      variant="outline"
      onClick={() => setOpenSearch(true)}
      className="h-10 w-full max-w-xs justify-start gap-2.5 rounded-lg bg-fd-background px-3 text-sm font-normal text-fd-muted-foreground hover:bg-fd-accent"
    >
      <SearchIcon className="size-4" />
      <span className="flex-1 text-left">Tìm bài viết…</span>
      <Kbd>⌘ K</Kbd>
    </Button>
  );
}

export function Footer({ products = [] }: { products?: Product[] }) {
  return (
    <footer className="relative mt-auto overflow-hidden border-t bg-fd-background">
      <div className="mx-auto grid w-full max-w-(--fd-layout-width) gap-12 px-4 pt-16 pb-14 sm:grid-cols-2 md:px-6 md:pt-20 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10">
        <div className="flex flex-col gap-6 sm:col-span-2 lg:col-span-1">
          <Link to="/" aria-label="DEFEAT Trợ giúp" className="inline-flex w-fit items-center gap-2.5 text-fd-foreground">
            <BrandMark className="h-7 w-auto" />
            <BrandWordmark className="h-4 w-auto" />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-pretty text-fd-muted-foreground">
            Trung tâm trợ giúp chính thức của DEFEAT: hướng dẫn cài đặt, cấu hình và vận hành sản phẩm cho người quản trị.
          </p>
          <FooterSearch />
        </div>

        <Column title="Sản phẩm">
          {products.map((p) => (
            <li key={p.url}>
              <Link to={p.url} className={LINK}>
                {p.logo && <img src={p.logo} alt="" width={20} height={20} className="size-5 rounded-md border object-cover" />}
                {p.name}
                {p.count !== undefined && <span className="text-xs text-fd-muted-foreground/70 tabular-nums">{p.count}</span>}
              </Link>
            </li>
          ))}
        </Column>

        <Column title="Hệ sinh thái">
          {ECOSYSTEM.map((l) => (
            <li key={l.url}>
              <a href={l.url} className={LINK}>
                {l.text}
                <External />
              </a>
            </li>
          ))}
        </Column>

        <Column title="Liên hệ">
          <li>
            <a href={`mailto:${contact.email}`} className={LINK}>
              <MailIcon className="size-4" />
              {contact.email}
            </a>
          </li>
          <li>
            <a href={`tel:${contact.tel}`} className={`${LINK} tabular-nums`}>
              <PhoneIcon className="size-4" />
              {contact.phone}
            </a>
          </li>
          <li>
            <a href={links.contact} className={LINK}>
              <LifeBuoyIcon className="size-4" />
              Liên hệ hỗ trợ
              <External />
            </a>
          </li>
        </Column>
      </div>

      <div className="mx-auto w-full max-w-(--fd-layout-width) px-4 md:px-6">
        <Separator className="bg-fd-border" />
        <div className="flex flex-col-reverse gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-fd-muted-foreground">© {new Date().getFullYear()} DEFEAT. Bảo lưu mọi quyền.</p>
          <ul className="flex items-center gap-1.5">
            {SOCIAL.map((s) => (
              <li key={s.url}>
                <Button asChild variant="ghost" size="icon" className="size-8 rounded-full hover:bg-fd-accent">
                  <a href={s.url} target="_blank" rel="noopener" aria-label={s.label} title={s.label}>
                    {s.icon ? (
                      <img
                        src={`/tech/${s.icon}.svg`}
                        alt=""
                        width={16}
                        height={16}
                        className={`size-4 ${s.icon === "github" ? "dark:invert" : ""}`}
                      />
                    ) : (
                      <MegaphoneIcon className="size-4 text-fd-muted-foreground" />
                    )}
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
