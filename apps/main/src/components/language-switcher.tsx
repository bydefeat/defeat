import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@defeat/ui/components/dropdown-menu";
import { ChevronIcon } from "~/components/icons";
import { Flag } from "~/components/flag";
import { useTranslation } from "react-i18next";
import { LOCALES, loadAllFonts, useLocale, type Locale } from "~/lib/i18n";

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const current = LOCALES.find((l) => l.code === locale)!;
  return (
    <DropdownMenu modal={false} onOpenChange={(open) => open && loadAllFonts()}>
      <DropdownMenuTrigger
        aria-label={t("common.language")}
        className="flex h-11 items-center gap-2 rounded-full bg-white/[0.04] pr-3 pl-2.5 text-sm font-medium text-white/80 ring-1 ring-white/10 backdrop-blur-xl transition-colors outline-none hover:bg-white/[0.08] hover:text-white focus-visible:ring-2 focus-visible:ring-white/50 data-[state=open]:bg-white/[0.08] data-[state=open]:text-white"
      >
        <Flag of={current.flag} />
        <span className="uppercase">{current.code}</span>
        <ChevronIcon className="size-3.5 opacity-50 transition-transform in-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-56 rounded-2xl border-0 bg-neutral-950/95 p-1.5 text-white shadow-[0_20px_50px_-12px_rgb(0_0_0/0.8)] ring-1 ring-white/10 backdrop-blur-xl"
      >
        <DropdownMenuRadioGroup value={locale} onValueChange={(v) => setLocale(v as Locale)}>
          {LOCALES.map((l) => (
            <DropdownMenuRadioItem
              key={l.code}
              value={l.code}
              className="min-h-10 gap-3 rounded-xl py-1.5 pr-9 pl-2.5 text-sm text-white/70 focus:bg-white/[0.06] focus:text-white data-[state=checked]:text-white [&_[data-slot=dropdown-menu-radio-item-indicator]_svg]:text-white"
            >
              <Flag of={l.flag} />
              <span lang={l.code} className="leading-7">
                {l.name}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
