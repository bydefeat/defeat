import { BrandMark, BrandWordmark } from "@defeat/ui/components/brand";
import { Separator } from "@defeat/ui/components/separator";
import { host, URLS } from "@defeat/ui/lib/brand";
import { contact, links } from "~/config/site";

const GROUPS = [
  {
    title: "DEFEAT",
    links: [
      { text: host(URLS.main), url: links.home },
      { text: host(URLS.docs), url: URLS.docs },
    ],
  },
  {
    title: "Hỗ trợ",
    links: [
      { text: "Liên hệ hỗ trợ", url: links.contact },
      { text: contact.email, url: `mailto:${contact.email}` },
      { text: contact.phone, url: `tel:${contact.tel}` },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-fd-card text-fd-secondary-foreground">
      <div className="mx-auto grid w-full max-w-(--fd-layout-width) gap-10 px-4 py-12 sm:grid-cols-[1fr_auto_auto] sm:gap-16 md:px-6">
        <div>
          <div className="flex items-center gap-2 text-fd-foreground">
            <BrandMark className="h-5 w-auto" />
            <BrandWordmark className="h-5 w-auto" />
          </div>
          <p className="mt-3 max-w-xs text-sm text-fd-muted-foreground">Trung tâm trợ giúp cho sản phẩm và dịch vụ của DEFEAT.</p>
        </div>
        {GROUPS.map((g) => (
          <nav key={g.title} aria-label={g.title} className="flex flex-col gap-2.5 text-sm">
            <p className="font-medium text-fd-foreground">{g.title}</p>
            {g.links.map((l) => (
              <a key={l.url} href={l.url} className="text-fd-muted-foreground transition-colors hover:text-fd-foreground">
                {l.text}
              </a>
            ))}
          </nav>
        ))}
      </div>
      <Separator className="bg-fd-border" />
      <p className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-6 text-xs text-fd-muted-foreground md:px-6">
        © {new Date().getFullYear()} DEFEAT. Bảo lưu mọi quyền.
      </p>
    </footer>
  );
}
