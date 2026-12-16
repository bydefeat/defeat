import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@defeat/ui/components/collapsible";
import type { TOCItemType } from "fumadocs-core/toc";
import { TOCProvider, TOCScrollArea, useTOCItems } from "fumadocs-ui/components/toc";
import { TOCItem, TOCItems } from "fumadocs-ui/components/toc/block";
import { ChevronDown, TextAlignLeft } from "defeat-icons-react";
import { useState } from "react";
import { isPlainClick, scrollToId } from "@defeat/ui/hooks/use-lenis";

function Heading({ label }: { label: string }) {
  return (
    <h3 className="inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground">
      <TextAlignLeft className="size-4 text-zinc-500" />
      {label}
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

export function PageAside({ toc, label }: { toc: TOCItemType[]; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <nav
      aria-label={label}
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
                  <TextAlignLeft className="size-4 text-zinc-500" />
                  {label}
                </span>
                <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180 text-zinc-500" />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3">
                <TocList />
              </CollapsibleContent>
            </Collapsible>
            <div className="hidden flex-col gap-3 pt-8 lg:flex">
              <Heading label={label} />
              <TocList />
            </div>
          </>
        )}
      </TOCProvider>
    </nav>
  );
}
