import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@defeat/ui/components/collapsible";
import { ChannelIcon, GithubIcon, TelegramIcon, ZaloIcon } from "@defeat/ui/components/icons";
import type { TOCItemType } from "fumadocs-core/toc";
import { TOCProvider, TOCScrollArea, useTOCItems } from "fumadocs-ui/components/toc";
import { TOCItem, TOCItems } from "fumadocs-ui/components/toc/block";
import { ArrowUpRight, ChevronDown, Envelope, TextAlignLeft } from "defeat-icons-react";
import { useState } from "react";
import { isPlainClick, scrollToId } from "@defeat/ui/hooks/use-lenis";
import { contact, SITES } from "~/config/site";

const LINK = "group inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground";

function Heading() {
  return (
    <h3 className="inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground">
      <TextAlignLeft className="size-4" />
      Trong trang này
    </h3>
  );
}

function TocList() {
  const items = useTOCItems();
  return (
    <TOCScrollArea>
      <TOCItems>
        {items.map((item) => (
          <TOCItem key={item.url} item={item} />
        ))}
      </TOCItems>
    </TOCScrollArea>
  );
}

const SOCIAL = [
  { label: "Zalo", url: contact.zalo, Icon: ZaloIcon },
  { label: "Telegram", url: contact.telegram, Icon: TelegramIcon },
  { label: "Kênh tin tức", url: contact.news, Icon: ChannelIcon },
  { label: "GitHub", url: contact.github, Icon: GithubIcon },
];

export function PageAside({ toc }: { toc: TOCItemType[] }) {
  const [open, setOpen] = useState(false);
  return (
    <nav
      aria-label="Trong trang này"
      onClickCapture={(e) => {
        const href = (e.target as HTMLElement).closest("a")?.getAttribute("href");
        if (!href?.startsWith("#") || !isPlainClick(e)) return;
        let id = href.slice(1);
        try {
          id = decodeURIComponent(id);
        } catch {}
        if (!scrollToId(id)) return;
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }}
      className="sticky top-(--header-full) z-10 order-first -mx-4 flex max-h-[calc(100vh-var(--header-full))] flex-col overflow-y-auto bg-fd-background/75 px-4 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:order-last lg:col-span-2 lg:mx-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none"
    >
      <TOCProvider toc={toc}>
        {toc.length > 0 && (
          <>
            <Collapsible open={open} onOpenChange={setOpen} className="flex flex-col border-b pt-4 pb-2.5 sm:pt-6 sm:pb-4.5 lg:hidden">
              <CollapsibleTrigger className="group flex items-center justify-between gap-1.5 text-sm text-fd-muted-foreground focus-visible:outline-none">
                <span className="inline-flex items-center gap-1.5">
                  <TextAlignLeft className="size-4" />
                  Trong trang này
                </span>
                <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3">
                <TocList />
              </CollapsibleContent>
            </Collapsible>
            <div className="hidden flex-col gap-3 pt-8 lg:flex">
              <Heading />
              <TocList />
            </div>
          </>
        )}
      </TOCProvider>

      <div className="hidden flex-col gap-6 py-8 lg:flex">
        <div className={`flex flex-col gap-2 ${toc.length ? "border-t border-dashed pt-6" : ""}`}>
          <p className="mb-1 text-sm font-semibold">Hệ sinh thái DEFEAT</p>
          {SITES.filter((s) => !s.active).map((s) => (
            <a key={s.text} href={s.url} target="_blank" rel="noopener" className={LINK}>
              {s.text}
              <ArrowUpRight className="size-2.5 -translate-y-1 opacity-60" />
            </a>
          ))}
          <a href={`mailto:${contact.email}`} className={LINK}>
            <Envelope className="size-4" />
            {contact.email}
          </a>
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
