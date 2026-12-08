import { BrandMark, BrandWordmark } from "@defeat/ui/components/brand";
import { host, URLS } from "@defeat/ui/lib/brand";
import { contact, links } from "~/config/site";

const LINKS = [
  { text: host(URLS.main), url: links.home },
  { text: host(URLS.docs), url: URLS.docs },
  { text: "Liên hệ hỗ trợ", url: links.contact },
  { text: contact.email, url: `mailto:${contact.email}` },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-fd-card py-12 text-fd-secondary-foreground">
      <div className="mx-auto flex w-full max-w-(--fd-layout-width) flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
        <div>
          <div className="flex items-center gap-2 text-fd-foreground">
            <BrandMark className="h-5 w-auto" />
            <BrandWordmark className="h-5 w-auto" />
          </div>
          <p className="mt-2 text-xs text-fd-muted-foreground">© {new Date().getFullYear()} DEFEAT. Trung tâm trợ giúp.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {LINKS.map((l) => (
            <a key={l.url} href={l.url} className="text-fd-muted-foreground transition-colors hover:text-fd-foreground">
              {l.text}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
