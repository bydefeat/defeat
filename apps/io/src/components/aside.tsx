import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@defeat/ui/components/collapsible";
import { ArrowIcon, ChannelIcon, GithubIcon, MailIcon, TelegramIcon, ZaloIcon } from "@defeat/ui/components/icons";
import { AnchorProvider, TOCItem, type TOCItemType } from "fumadocs-core/toc";
import { CheckIcon, ChevronDownIcon, CopyIcon, FileTextIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { contact, SITES } from "~/config/site";

const PAD: Record<number, string> = { 2: "ps-3.5", 3: "ps-6", 4: "ps-8.5", 5: "ps-11" };
const LINK = "group inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground";

function TocList({ toc }: { toc: TOCItemType[] }) {
  return (
    <ul className="flex flex-col border-s">
      {toc.map((item) => (
        <li key={item.url}>
          <TOCItem
            href={item.url}
            className={`-ms-px block truncate border-s border-transparent py-1 pe-2 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground data-[active=true]:border-brand data-[active=true]:text-brand ${PAD[item.depth] ?? "ps-3.5"}`}
          >
            {item.title}
          </TOCItem>
        </li>
      ))}
    </ul>
  );
}

function Ext({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <a href={href} target={href.startsWith("/") ? undefined : "_blank"} rel="noopener" className={LINK}>
      <span className="flex size-5 items-center justify-center [&>svg]:size-4.5">{icon}</span>
      {children}
      <ArrowIcon className="size-2.5 -translate-y-1 opacity-60" />
    </a>
  );
}

function CopyPage({ markdownUrl }: { markdownUrl: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={LINK}
      onClick={async () => {
        await navigator.clipboard.writeText(await (await fetch(markdownUrl)).text());
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      <span className="flex size-5 items-center justify-center [&>svg]:size-4.5">{done ? <CheckIcon /> : <CopyIcon />}</span>
      {done ? "Đã sao chép" : "Sao chép trang"}
    </button>
  );
}

const SOCIAL = [
  { label: "Zalo", url: contact.zalo, Icon: ZaloIcon },
  { label: "Telegram", url: contact.telegram, Icon: TelegramIcon },
  { label: "Kênh tin tức", url: contact.news, Icon: ChannelIcon },
  { label: "GitHub", url: contact.github, Icon: GithubIcon },
];

export function PageAside({ toc, markdownUrl }: { toc: TOCItemType[]; markdownUrl: string }) {
  const [open, setOpen] = useState(false);
  return (
    <nav
      aria-label="Trong trang này"
      className="sticky top-(--header-full) z-10 order-first -mx-4 flex max-h-[calc(100vh-var(--header-full))] flex-col overflow-y-auto bg-fd-background/75 px-4 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:order-last lg:col-span-2 lg:mx-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none"
    >
      <AnchorProvider toc={toc}>
        {toc.length > 0 && (
          <Collapsible
            open={open}
            onOpenChange={setOpen}
            className="flex flex-col border-b border-dashed pt-4 pb-2.5 sm:pt-6 sm:pb-4.5 lg:border-0 lg:py-8"
          >
            <CollapsibleTrigger className="group flex items-center gap-1.5 text-sm font-semibold focus-visible:outline-none lg:pointer-events-none">
              Trong trang này
              <ChevronDownIcon className="size-4 transition-transform group-data-[state=open]:rotate-180 lg:hidden" />
            </CollapsibleTrigger>
            <CollapsibleContent forceMount className="mt-3 data-[state=closed]:hidden lg:block! lg:data-[state=closed]:block">
              <TocList toc={toc} />
            </CollapsibleContent>
          </Collapsible>
        )}
      </AnchorProvider>

      <div className={`hidden flex-col gap-6 pb-8 lg:flex ${toc.length ? "" : "pt-8"}`}>
        <div className={`flex flex-col gap-2 ${toc.length ? "border-t border-dashed pt-6" : ""}`}>
          <Ext href={markdownUrl} icon={<FileTextIcon />}>
            Mở dạng Markdown
          </Ext>
          <CopyPage markdownUrl={markdownUrl} />
          <Ext href={`mailto:${contact.email}`} icon={<MailIcon />}>
            Góp ý bài viết
          </Ext>
        </div>

        <div className="flex flex-col gap-2 border-t border-dashed pt-6">
          <p className="mb-1 text-sm font-semibold">Hệ sinh thái DEFEAT</p>
          {SITES.filter((s) => !s.active).map((s) => (
            <a key={s.text} href={s.url} target="_blank" rel="noopener" className={LINK}>
              {s.text}
              <ArrowIcon className="size-2.5 -translate-y-1 opacity-60" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-1 border-t border-dashed pt-6">
          {SOCIAL.map(({ label, url, Icon }) => (
            <a
              key={label}
              href={url}
              target="_blank"
              rel="noopener"
              aria-label={label}
              title={label}
              className="flex size-8 items-center justify-center rounded-md text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
            >
              <Icon className="size-4.5" />
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
