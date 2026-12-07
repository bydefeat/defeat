import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@defeat/ui/components/command";
import { Kbd, KbdGroup } from "@defeat/ui/components/kbd";
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { SearchIcon } from "~/components/icons";
import type { Article, Space } from "~/lib/help";
import { search } from "~/lib/search";

const OpenSearch = createContext<(scope?: Space) => void>(() => {});

export function SearchProvider({ spaces, children }: { spaces: Space[]; children: React.ReactNode }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<Space>();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setScope(undefined);
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pool = scope ? scope.articles : spaces.flatMap((s) => s.articles);
  const hits = query.trim() ? search(pool, query).slice(0, 40) : scope ? pool.slice(0, 10) : pool.filter((a) => a.popular);
  const groups = new Map<Space, Article[]>();
  for (const a of hits) groups.set(a.space, [...(groups.get(a.space) ?? []), a]);

  const go = (a: Article) => {
    setOpen(false);
    setQuery("");
    void navigate("/" + a.slug);
  };

  return (
    <OpenSearch.Provider
      value={(s) => {
        setScope(s);
        setOpen(true);
      }}
    >
      {children}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Tìm bài viết"
        description="Gõ từ khoá, có dấu hay không dấu đều được."
        className="dark top-[12vh] bg-[#0b0b0b] text-white ring-1 ring-white/12 sm:max-w-xl"
      >
        <Command shouldFilter={false} className="bg-transparent">
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder={scope ? `Tìm trong ${scope.title}` : "Tìm bài viết, ví dụ: cài đặt"}
          />
          {scope && (
            <div className="flex items-center gap-2 px-3 pt-2 text-xs">
              <Badge variant="secondary">{scope.title}</Badge>
              <Button variant="link" size="xs" className="text-white/60" onClick={() => setScope(undefined)}>
                Tìm mọi nơi
              </Button>
            </div>
          )}
          <CommandList className="max-h-[min(60vh,28rem)] p-1">
            <CommandEmpty className="text-white/50">Không có bài viết nào khớp.</CommandEmpty>
            {[...groups].map(([space, list]) => (
              <CommandGroup key={space.slug} heading={query.trim() || scope ? space.title : `Phổ biến · ${space.title}`}>
                {list.map((a) => (
                  <CommandItem key={a.slug} value={a.slug} onSelect={() => go(a)} className="flex-col items-start gap-0.5 py-2">
                    <span className="text-[11px] text-white/40">{a.section}</span>
                    <span className="font-medium text-white">{a.title}</span>
                    {a.description && <span className="line-clamp-1 text-xs text-white/50">{a.description}</span>}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
          <div className="hidden items-center gap-4 border-t border-white/10 px-3 py-2 text-[11px] text-white/45 sm:flex">
            <span className="flex items-center gap-1.5">
              <KbdGroup>
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd>
              </KbdGroup>
              chọn
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>↵</Kbd> mở
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>Esc</Kbd> đóng
            </span>
          </div>
        </Command>
      </CommandDialog>
    </OpenSearch.Provider>
  );
}

export const useSearch = () => useContext(OpenSearch);

export function SearchTrigger({
  scope,
  large,
  className,
  onOpen,
}: {
  scope?: Space;
  large?: boolean;
  className?: string;
  onOpen?: () => void;
}) {
  const open = useSearch();
  return (
    <Button
      variant="outline"
      onClick={() => {
        onOpen?.();
        open(scope);
      }}
      className={`w-full justify-start gap-2 rounded-full border-white/12 bg-white/[0.04] font-normal text-white/45 hover:bg-white/[0.07] hover:text-white/70 dark:bg-white/[0.04] ${large ? "h-14 px-5 text-base" : "h-9 px-3"} ${className ?? ""}`}
    >
      <SearchIcon className={large ? "size-5" : "size-4"} />
      <span className="truncate">{scope ? `Tìm trong ${scope.title}` : large ? "Tìm bài viết, ví dụ: cài đặt" : "Tìm bài viết"}</span>
      {!scope && (
        <KbdGroup className="ml-auto hidden sm:inline-flex">
          <Kbd className="bg-white/10 text-white/60">⌘</Kbd>
          <Kbd className="bg-white/10 text-white/60">K</Kbd>
        </KbdGroup>
      )}
    </Button>
  );
}
