import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@defeat/ui/components/sheet";
import { Menu, X } from "lucide-react";
import { useState, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink } from "react-router";
import { BrandMark, BrandWordmark } from "~/components/brand-mark";
import { LanguageSwitcher } from "~/components/language-switcher";

const ISLAND = "rounded-full bg-white/[0.04] ring-1 ring-white/10 backdrop-blur-xl";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-white/50";
const ICON_BUTTON = `${ISLAND} ${FOCUS} flex size-11 items-center justify-center text-white/80 transition-colors hover:bg-white/[0.08] hover:text-white`;

const NAV = [
  { to: "/", label: "nav.home" },
  { to: "/services", label: "nav.services" },
  { to: "/products", label: "nav.products" },
  { to: "/contact", label: "nav.contact" },
] as const;

function MobileMenu() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label={t("common.menu")} className={`${ICON_BUTTON} md:hidden`}>
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent
        side="top"
        showCloseButton={false}
        className="gap-0 border-0 bg-black/85 data-[side=top]:h-dvh px-5 text-white backdrop-blur-2xl data-open:duration-300"
      >
        <SheetTitle className="sr-only">{t("common.menu")}</SheetTitle>
        <div className="flex h-20 shrink-0 items-center justify-between">
          <Link to="/" aria-label="DEFEAT" onClick={() => setOpen(false)} className={`${FOCUS} rounded-md`}>
            <BrandMark className="h-8 w-auto text-white" />
          </Link>
          <button type="button" aria-label={t("common.close")} onClick={() => setOpen(false)} className={ICON_BUTTON}>
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col justify-center gap-1 pb-24">
          {NAV.map((item, i) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              onClick={() => setOpen(false)}
              style={{ animationDelay: `${80 + i * 60}ms` }}
              className={({ isActive }) =>
                `${FOCUS} animate-in fill-mode-both fade-in slide-in-from-bottom-3 rounded-lg py-2 text-4xl font-semibold tracking-tight duration-500 motion-reduce:animate-none ${isActive ? "text-white" : "text-white/40 hover:text-white"}`
              }
            >
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

export function SiteHeader({ logoRef, ready = true }: { logoRef?: Ref<SVGSVGElement>; ready?: boolean }) {
  const { t } = useTranslation();
  const show = `transition-opacity delay-500 duration-700 motion-reduce:transition-none ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`;
  return (
    <header className="fixed inset-x-0 top-0 z-20 bg-linear-to-b from-black/80 via-black/40 to-transparent">
      <div className="relative mx-auto flex h-20 max-w-7xl items-center gap-3 px-5 sm:px-8">
        <Link to="/" aria-label="DEFEAT" className={`${FOCUS} flex shrink-0 items-center gap-3 rounded-md`}>
          <BrandMark ref={logoRef} className={`h-8 w-auto ${ready ? "" : "invisible"}`} />
          <BrandWordmark shown={ready} className="hidden h-8 w-auto min-[420px]:block" />
        </Link>
        <nav className={`${ISLAND} ${show} absolute left-1/2 hidden h-11 -translate-x-1/2 items-center gap-0.5 p-1 md:flex`}>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                `${FOCUS} flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors ${isActive ? "bg-white/[0.09] text-white" : "text-white/60 hover:bg-white/[0.05] hover:text-white"}`
              }
            >
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
        <div className={`${show} ml-auto flex items-center gap-2`}>
          <LanguageSwitcher />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
