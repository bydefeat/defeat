import { Button } from "@defeat/ui/components/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@defeat/ui/components/navigation-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@defeat/ui/components/sheet";
import { CloseIcon, MenuIcon } from "~/components/icons";
import { useEffect, useState, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";
import { BrandMark, BrandWordmark } from "~/components/brand-mark";
import { LanguageSwitcher } from "~/components/language-switcher";
import { holdGrid } from "~/features/light-grid/light-grid";

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-white/50";

const NAV = [
  { to: "/", label: "nav.home" },
  { to: "/services", label: "nav.services" },
  { to: "/products", label: "nav.products" },
  { to: "/contact", label: "nav.contact" },
] as const;

// Header icon buttons: the glass pill, matched to the language switcher.
const ICON = "size-11 text-white/80 ring-white/10 backdrop-blur-xl hover:text-white";

function useActive() {
  const { pathname, hash } = useLocation();
  return (to: string) => {
    const [path, id] = to.split("#");
    if (id) return pathname === path && hash === `#${id}`;
    // Sections own their sub-pages: /services/x highlights Services.
    return path === "/" ? pathname === "/" && !hash : pathname === path || pathname.startsWith(`${path}/`);
  };
}

function MobileMenu() {
  const active = useActive();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  useEffect(() => holdGrid(open), [open]);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="brand-outline" aria-label={t("common.menu")} className={`${ICON} md:hidden`}>
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="top"
        showCloseButton={false}
        className="gap-0 border-0 bg-black data-[side=top]:h-dvh px-5 text-white data-open:duration-300"
      >
        <SheetTitle className="sr-only">{t("common.menu")}</SheetTitle>
        <div className="flex h-20 shrink-0 items-center justify-between">
          <Link
            to="/"
            aria-label="DEFEAT"
            onClick={() => setOpen(false)}
            className={`${FOCUS} rounded-md`}
          >
            <BrandMark className="h-8 w-auto text-white" />
          </Link>
          <SheetClose asChild>
            <Button variant="brand-outline" aria-label={t("common.close")} className={ICON}>
              <CloseIcon className="size-5" />
            </Button>
          </SheetClose>
        </div>
        <nav className="flex flex-1 flex-col justify-center gap-1 pb-24">
          {NAV.map((item, i) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active(item.to) ? "page" : undefined}
              onClick={() => setOpen(false)}
              style={{ animationDelay: `${80 + i * 60}ms` }}
              className={`${FOCUS} animate-in fill-mode-both fade-in slide-in-from-bottom-3 rounded-lg py-2 text-4xl font-semibold tracking-tight duration-500 motion-reduce:animate-none ${active(item.to) ? "text-white" : "text-white/40 hover:text-white"}`}
            >
              {t(item.label)}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

export function SiteHeader({
  logoRef,
  ready = true,
}: {
  logoRef?: Ref<SVGSVGElement>;
  ready?: boolean;
}) {
  const { t } = useTranslation();
  const active = useActive();
  const show = `transition-opacity delay-500 duration-700 motion-reduce:transition-none ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`;
  return (
    <header className="fixed inset-x-0 top-0 z-20 bg-linear-to-b from-black/80 via-black/40 to-transparent">
      <div className="relative mx-auto flex h-20 max-w-7xl items-center gap-3 px-5 sm:px-8">
        <Link
          to="/"
          aria-label="DEFEAT"
          className={`${FOCUS} flex shrink-0 items-center gap-3 rounded-md`}
        >
          <BrandMark
            ref={logoRef}
            className={`h-8 w-auto ${ready ? "" : "invisible"}`}
          />
          <BrandWordmark
            shown={ready}
            className="hidden h-8 w-auto min-[420px]:block"
          />
        </Link>
        <NavigationMenu
          viewport={false}
          className={`${show} absolute left-1/2 hidden h-11 -translate-x-1/2 rounded-full bg-white/[0.04] p-1 ring-1 ring-white/10 backdrop-blur-xl md:flex`}
        >
          <NavigationMenuList className="gap-0.5">
            {NAV.map((item) => (
              <NavigationMenuItem key={item.to}>
                <NavigationMenuLink
                  asChild
                  active={active(item.to)}
                  className="h-9 rounded-full px-4 font-medium text-white/60 hover:bg-white/[0.05] hover:text-white focus:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:outline-none data-active:bg-white/[0.09] data-active:text-white data-active:hover:bg-white/[0.09] data-active:focus:bg-white/[0.09]"
                >
                  <Link to={item.to}>{t(item.label)}</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
        <div className={`${show} ml-auto flex items-center gap-2`}>
          <LanguageSwitcher />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
