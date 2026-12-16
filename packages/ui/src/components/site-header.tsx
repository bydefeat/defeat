import { Button } from "@defeat/ui/components/button";
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from "@defeat/ui/components/navigation-menu";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@defeat/ui/components/sheet";
import { SiteLogo } from "@defeat/ui/components/site-intro";
import { isPlainClick, scrollToId } from "@defeat/ui/hooks/use-lenis";
import { Magnifier, MenuBars, Moon, Sun, Xmark } from "defeat-icons-react";
import { useTheme } from "next-themes";
import { useState, type ComponentProps } from "react";
import { Link, useLocation } from "react-router";

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-fd-ring";
const ICON =
  "size-11 rounded-full bg-fd-foreground/[0.04] text-fd-foreground/80 ring-1 ring-fd-foreground/15 backdrop-blur-md hover:bg-fd-foreground/[0.08] hover:text-fd-foreground";

export type HeaderNavItem = { id: string; label: string; href?: string };

function NavLink({ item, onClick, delay = 0, ...props }: { item: HeaderNavItem; delay?: number } & ComponentProps<"a">) {
  const { pathname } = useLocation();
  if (item.href)
    return (
      <a href={item.href} onClick={onClick} {...props}>
        {item.label}
      </a>
    );
  if (pathname !== "/")
    return (
      <Link to={{ pathname: "/", hash: item.id }} onClick={onClick} {...props}>
        {item.label}
      </Link>
    );
  return (
    <a
      href={`#${item.id}`}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (!isPlainClick(e) || !document.getElementById(item.id)) return;
        e.preventDefault();
        setTimeout(() => scrollToId(item.id), delay);
      }}
    >
      {item.label}
    </a>
  );
}

function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      aria-label="Đổi giao diện sáng/tối"
      className={ICON}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="size-5 dark:hidden text-zinc-500" />
      <Moon className="hidden size-5 dark:block text-zinc-500" />
    </Button>
  );
}

function MobileMenu({ nav }: { nav: HeaderNavItem[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" aria-label="Mở menu" className={`${ICON} md:hidden`}>
          <MenuBars className="size-5 text-zinc-500" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="top"
        showCloseButton={false}
        className="gap-0 border-0 bg-fd-background px-5 text-fd-foreground data-open:duration-300 data-[side=top]:h-dvh"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex h-20 shrink-0 items-center justify-between">
          <span />
          <SheetClose asChild>
            <Button variant="ghost" aria-label="Đóng" className={ICON}>
              <Xmark className="size-5 text-zinc-500" />
            </Button>
          </SheetClose>
        </div>
        <nav className="flex flex-1 flex-col justify-center gap-1 pb-24">
          {nav.map((item, i) => (
            <NavLink
              key={item.id}
              item={item}
              onClick={() => setOpen(false)}
              delay={350}
              style={{ animationDelay: `${80 + i * 60}ms` }}
              className={`${FOCUS} animate-in rounded-lg py-2 text-4xl font-semibold tracking-tight duration-500 fill-mode-both fade-in slide-in-from-bottom-3 motion-reduce:animate-none ${"text-fd-foreground/60 hover:text-fd-foreground"}`}
            />
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

export function SiteHeader({ nav, label, onSearch }: { nav: HeaderNavItem[]; label: string; onSearch: () => void }) {
  return (
    <header className="sticky top-0 z-40 bg-linear-to-b from-fd-background via-fd-background/90 to-fd-background/70 backdrop-blur-md">
      <div className="relative mx-auto flex h-20 max-w-7xl items-center gap-3 px-5 sm:px-8">
        <Link
          to="/"
          aria-label={label}
          className={`${FOCUS} flex shrink-0 items-center gap-3 rounded-md [&>svg:last-of-type]:max-[420px]:hidden`}
        >
          <SiteLogo />
        </Link>
        <NavigationMenu
          viewport={false}
          className="absolute left-1/2 hidden h-11 -translate-x-1/2 rounded-full bg-fd-foreground/[0.04] p-1 ring-1 ring-fd-foreground/10 backdrop-blur-xl md:flex"
        >
          <NavigationMenuList className="gap-0.5">
            {nav.map((item) => (
              <NavigationMenuItem key={item.id}>
                <NavigationMenuLink
                  asChild
                  className="h-9 rounded-full px-4 font-medium text-fd-foreground/60 hover:bg-fd-foreground/[0.05] hover:text-fd-foreground focus:bg-fd-foreground/[0.05] focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none data-active:bg-fd-foreground/[0.09] data-active:text-fd-foreground data-active:hover:bg-fd-foreground/[0.09] data-active:focus:bg-fd-foreground/[0.09]"
                >
                  <NavLink item={item} />
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" aria-label="Tìm kiếm" className={ICON} onClick={onSearch}>
            <Magnifier className="size-5 text-zinc-500" />
          </Button>
          <ThemeButton />
          <MobileMenu nav={nav} />
        </div>
      </div>
    </header>
  );
}
