import { Button } from "@defeat/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@defeat/ui/components/dropdown-menu";
import { GithubIcon, MenuIcon } from "@defeat/ui/components/icons";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@defeat/ui/components/sheet";
import { SiteLogo } from "@defeat/ui/components/site-intro";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { ChevronDown } from "defeat-icons-react";
import { MoonIcon, SearchIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { contact, SITES } from "~/config/site";
import { catalog, STATUS, type Infra, type Version } from "~/lib/catalog";
import { techTone } from "~/lib/tone";

export type Tab = { title: ReactNode; url: string; icon?: ReactNode; active: boolean };

const CONTAINER = "mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8";
const ICON_BTN = "size-8 rounded-md text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground";

export function InfraIcon({ src, className = "size-5" }: { src?: string; className?: string }) {
  if (!src) return null;
  return <img src={src} alt="" width={20} height={20} className={`shrink-0 object-contain ${techTone(src)} ${className}`} />;
}

export function StatusBadge({ status }: { status: Version["status"] }) {
  const s = STATUS[status];
  return <span className={`rounded px-1.5 py-px text-[0.6875rem] leading-4 font-medium ring ring-inset ${s.tone}`}>{s.label}</span>;
}

function VersionSelect({ infra, version, versionUrl }: { infra?: Infra; version?: Version; versionUrl: (i: string, v: string) => string }) {
  const navigate = useNavigate();
  const label = version ? version.title : "Chọn hạ tầng";
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex max-w-56 min-w-0 items-center gap-1 rounded-md bg-brand/10 px-1.5 py-0.5 text-xs font-semibold text-brand ring ring-brand/25 transition-colors ring-inset hover:bg-brand/15"
        >
          {infra && <InfraIcon src={infra.icon} className="size-3.5" />}
          <span className="truncate">{label}</span>
          <ChevronDown className="size-3.5 shrink-0" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={8} className="max-h-[70vh] w-72 overflow-y-auto">
        {catalog.map((i, n) => (
          <DropdownMenuGroup key={i.slug}>
            {n > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="flex items-center gap-2 text-xs text-fd-muted-foreground">
              <InfraIcon src={i.icon} className="size-4" />
              {i.title}
            </DropdownMenuLabel>
            {i.versions.map((v) => (
              <DropdownMenuItem
                key={v.slug}
                onSelect={() => navigate(versionUrl(i.slug, v.slug))}
                className={`justify-between ps-8 ${i.slug === infra?.slug && v.slug === version?.slug ? "font-semibold text-brand" : ""}`}
              >
                {v.title}
                <StatusBadge status={v.status} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        ))}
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
      <SunIcon className="size-5 dark:hidden" />
      <MoonIcon className="hidden size-5 dark:block" />
    </Button>
  );
}

function TabLink({ tab, onClick }: { tab: Tab; onClick?: () => void }) {
  return (
    <Link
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
                  className={`px-2.5 py-1.5 text-sm font-medium transition-colors ${s.active ? "text-brand" : "text-fd-muted-foreground hover:text-fd-foreground"}`}
                >
                  {s.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-1.5 lg:flex-1">
          <Button variant="ghost" size="icon" aria-label="Tìm kiếm" className={ICON_BTN} onClick={() => setOpenSearch(true)}>
            <SearchIcon className="size-5" />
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
                <MenuIcon className="size-5" />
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
                    <a href={s.url} className={`block py-1.5 text-sm ${s.active ? "text-brand" : "text-fd-muted-foreground"}`}>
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
