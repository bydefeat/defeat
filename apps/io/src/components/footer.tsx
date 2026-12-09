import { BrandMark } from "@defeat/ui/components/brand";
import { Button } from "@defeat/ui/components/button";
import { ChannelIcon, GithubIcon, TelegramIcon, ZaloIcon } from "@defeat/ui/components/icons";
import { Link } from "react-router";
import { contact, urls } from "~/config/site";
import { catalog, latest } from "~/lib/catalog";

type Entries = Record<string, string>;

const CONTAINER = "mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8";
const LINK = "text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground";

const COLUMNS = [
  {
    title: "DEFEAT",
    links: [
      { text: "Trang chủ", url: urls.main },
      { text: "Dịch vụ", url: `${urls.main}/services` },
      { text: "Sản phẩm", url: `${urls.main}/products` },
      { text: "Liên hệ", url: `${urls.main}/contact` },
    ],
  },
  {
    title: "Tài nguyên",
    links: [
      { text: "Trợ giúp", url: urls.help },
      { text: "Tài liệu", url: urls.docs },
    ],
  },
];

const SOCIAL = [
  { label: "Zalo", url: contact.zalo, Icon: ZaloIcon },
  { label: "Telegram", url: contact.telegram, Icon: TelegramIcon },
  { label: "Kênh tin tức", url: contact.news, Icon: ChannelIcon },
  { label: "GitHub", url: contact.github, Icon: GithubIcon },
];

export function Footer({ entries }: { entries: Entries }) {
  return (
    <footer>
      <div className="relative flex items-center justify-center">
        <div className="absolute inset-x-0 top-1/2 border-t" />
        <span className="relative bg-fd-background px-4 text-fd-foreground">
          <BrandMark className="h-5 w-auto" />
        </span>
      </div>

      <div className="border-b py-8 lg:py-12">
        <nav aria-label="Chân trang" className={`${CONTAINER} xl:grid xl:grid-cols-3 xl:gap-8`}>
          <div className="flex flex-col gap-8 lg:grid lg:auto-cols-fr lg:grid-flow-col xl:col-span-2">
            <div>
              <p className="text-sm font-semibold">Hạ tầng</p>
              <ul className="mt-6 space-y-4">
                {catalog.map((i) => (
                  <li key={i.slug}>
                    <Link to={entries[`${i.slug}/${latest(i)?.slug}`] ?? "/"} className={LINK}>
                      {i.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {COLUMNS.map((c) => (
              <div key={c.title}>
                <p className="text-sm font-semibold">{c.title}</p>
                <ul className="mt-6 space-y-4">
                  {c.links.map((l) => (
                    <li key={l.text}>
                      <a href={l.url} className={LINK}>
                        {l.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 xl:mt-0">
            <p className="text-sm font-semibold">Theo dõi cập nhật</p>
            <p className="mt-1 text-sm text-fd-muted-foreground">
              Phiên bản hạ tầng mới, ghi chú nâng cấp và thay đổi kiến trúc được đăng trên kênh Telegram của DEFEAT.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <a href={contact.news} target="_blank" rel="noopener">
                  <ChannelIcon />
                  Theo dõi kênh tin
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </Button>
            </div>
          </div>
        </nav>
      </div>

      <div className={`${CONTAINER} flex flex-col-reverse items-center gap-3 py-8 lg:flex-row lg:justify-between lg:py-4`}>
        <p className="text-sm text-fd-muted-foreground">Bản quyền © {new Date().getFullYear()} DEFEAT</p>
        <div className="flex items-center gap-1.5">
          {SOCIAL.map(({ label, url, Icon }) => (
            <Button key={label} asChild variant="ghost" size="icon" className="size-9 text-fd-muted-foreground hover:text-fd-foreground">
              <a href={url} target="_blank" rel="noopener" aria-label={label} title={label}>
                <Icon className="size-5" />
              </a>
            </Button>
          ))}
        </div>
      </div>
    </footer>
  );
}
