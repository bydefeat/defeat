import { Button } from "@defeat/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@defeat/ui/components/dropdown-menu";
import { GithubIcon } from "@defeat/ui/components/icons";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@defeat/ui/components/sheet";
import { SiteLogo } from "@defeat/ui/components/site-intro";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Check, ChevronDown, Magnifier, MenuBars, Moon, Sun } from "defeat-icons-react";
import { useTheme } from "next-themes";
import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { contact, SITES } from "~/config/site";
import { catalog, type Infra, type Version } from "~/lib/catalog";
import { techTone } from "~/lib/tone";

export type Tab = { title: ReactNode; url: string; icon?: ReactNode; active: boolean };

const CONTAINER = "mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8";
const ICON_BTN = "size-8 rounded-md text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground";

export function InfraIcon({ src, className = "size-5" }: { src?: string; className?: string }) {
  if (!src) return null;
  return <img src={src} alt="" width={20} height={20} className={`shrink-0 object-contain ${techTone(src)} ${className}`} />;
}

export function VersionSelect({
  infra,
  version,
  versionUrl,
}: {
  infra?: Infra;
  version?: Version;
  versionUrl: (i: string, v: string) => string;
}) {
  const navigate = useNavigate();
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex h-7 max-w-56 min-w-0 items-center gap-1.5 rounded-full bg-fd-background ps-1 pe-2 text-xs font-medium text-fd-foreground shadow-[0_0_0_1px_var(--color-fd-border)] transition-colors hover:bg-fd-accent data-[state=open]:bg-fd-accent"
        >
          <span className="grid size-5 place-items-center rounded-full bg-fd-muted">
            {infra && <InfraIcon src={infra.icon} className="size-3" />}
          </span>
          <span className="truncate">{infra && version ? `${infra.framework ?? infra.title} ${version.title}` : "Chọn hạ tầng"}</span>
          <ChevronDown className="size-3 shrink-0 text-fd-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={10} className="max-h-[70vh] w-80 overflow-y-auto rounded-2xl p-1.5">
        <DropdownMenuLabel className="px-2.5 pt-1.5 pb-2 text-xs font-medium text-fd-muted-foreground">Bộ hạ tầng</DropdownMenuLabel>
        {catalog.flatMap((i) =>
          i.versions.map((v) => {
            const active = i.slug === infra?.slug && v.slug === version?.slug;
            return (
              <DropdownMenuItem
                key={`${i.slug}/${v.slug}`}
                onSelect={() => navigate(versionUrl(i.slug, v.slug))}
                className="gap-3 rounded-xl px-2.5 py-2"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-fd-background shadow-[0_0_0_1px_var(--color-fd-border)]">
                  <InfraIcon src={i.icon} className="size-4.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{i.title}</span>
                  <span className="block truncate text-xs text-fd-muted-foreground">
                    {[v.title, i.framework, i.language].filter(Boolean).join(" · ")}
                  </span>
                </span>
                {active && <Check className="size-4 shrink-0 text-zinc-500" />}
              </DropdownMenuItem>
            );
          }),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Đổi giao diện sáng/tối"
      className={ICON_BTN}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="size-5 dark:hidden text-zinc-500" />
      <Moon className="hidden size-5 dark:block text-zinc-500" />
    </Button>
  );
}

function TabLink({ tab, onClick }: { tab: Tab; onClick?: () => void }) {
  return (
    <Link
      prefetch="intent"
      to={tab.url}
      onClick={onClick}
      aria-current={tab.active ? "page" : undefined}
      className={`group relative flex h-12 items-center gap-1.5 px-2.5 text-sm font-medium transition-colors after:absolute after:inset-x-2.5 after:-bottom-px after:h-px after:rounded-full ${
        tab.active ? "text-brand after:bg-brand" : "text-fd-muted-foreground hover:text-fd-foreground"
      }`}
    >
      {tab.icon && <span className="flex size-5 shrink-0 items-center justify-center [&>svg]:size-4.5">{tab.icon}</span>}
      {tab.title}
    </Link>
  );
}

export function Header({
  tabs,
  infra,
  version,
  versionUrl,
  sidebar,
}: {
  tabs: Tab[];
  infra?: Infra;
  version?: Version;
  versionUrl: (i: string, v: string) => string;
  sidebar?: ReactNode;
}) {
  const { setOpenSearch } = useSearchContext();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 flex flex-col border-b bg-fd-background/75 backdrop-blur-sm">
      <div className={`${CONTAINER} flex h-16 items-center justify-between gap-3`}>
        <div className="flex min-w-0 items-center gap-2.5 lg:flex-1">
          <Link
            prefetch="intent"
            to="/"
            aria-label="DEFEAT IO"
            className="flex h-8 shrink-0 items-center gap-2.5 text-fd-foreground [&>svg:last-of-type]:max-sm:hidden"
          >
            <SiteLogo />
          </Link>
          <VersionSelect infra={infra} version={version} versionUrl={versionUrl} />
        </div>

        <nav aria-label="Các trang DEFEAT" className="hidden lg:flex">
          <ul className="flex items-center gap-1.5">
            {SITES.map((s) => (
              <li key={s.text}>
                <a
                  href={s.url}
                  className="px-2.5 py-1.5 text-sm font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
                >
                  {s.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-1.5 lg:flex-1">
          <Button variant="ghost" size="icon" aria-label="Tìm kiếm" className={ICON_BTN} onClick={() => setOpenSearch(true)}>
            <Magnifier className="size-5 text-zinc-500" />
          </Button>
          <ThemeToggle />
          <Button asChild variant="ghost" size="icon" className={ICON_BTN}>
            <a href={contact.github} target="_blank" rel="noopener" aria-label="GitHub">
              <GithubIcon className="size-5" />
            </a>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Mở menu" className={`${ICON_BTN} lg:hidden`}>
                <MenuBars className="size-5 text-zinc-500" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full gap-0 overflow-y-auto bg-fd-background p-0 sm:max-w-sm">
              <SheetTitle className="flex h-16 items-center border-b px-4 text-base">Menu</SheetTitle>
              <nav aria-label="Các mục" className="border-b px-1.5 py-2">
                {tabs.map((t) => (
                  <TabLink key={t.url} tab={t} onClick={() => setOpen(false)} />
                ))}
              </nav>
              <div className="px-4 py-6" onClickCapture={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
                {sidebar}
              </div>
              <ul className="border-t px-4 py-4">
                {SITES.map((s) => (
                  <li key={s.text}>
                    <a href={s.url} className="block py-1.5 text-sm text-fd-muted-foreground">
                      {s.text}
                    </a>
                  </li>
                ))}
              </ul>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className={`${CONTAINER} hidden items-center lg:flex`}>
        <nav aria-label="Các mục" className="-mx-2.5 -mb-px">
          <ul className="flex items-center">
            {tabs.map((t) => (
              <li key={t.url}>
                <TabLink tab={t} />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
