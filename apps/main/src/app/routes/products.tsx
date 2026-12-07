import { ToggleGroup, ToggleGroupItem } from "@defeat/ui/components/toggle-group";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SiteHeader } from "~/components/site-header";
import { pageMeta, site } from "~/config/site";
import { FOCUS } from "~/features/hero/hero";
import { Cta, SiteFooter } from "~/features/home/cta";
import { CATEGORIES, listProducts, type ProductCategory } from "~/features/products/catalog";
import { ProductCard } from "~/features/products/product-card";
import { useLocale } from "~/lib/i18n";
import vi from "~/locales/vi.json";

export const meta = () => [
  ...pageMeta({ title: vi.productsPage.title, description: vi.productsPage.desc, path: "/products" }),
  {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: listProducts("vi").map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.meta.title, url: `${site.url}/products/${p.slug}` })),
    },
  },
];

const SLANT = "absolute inset-0 -z-10 -skew-x-[14deg] rounded-[9px] transition-colors duration-300";

export default function Products() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const products = listProducts(locale);
  const present = CATEGORIES.filter((c) => products.some((p) => p.meta.category === c));
  const [picked, setPicked] = useState<ProductCategory | "all">("all");
  const shown = products.filter((p) => picked === "all" || p.meta.category === picked);

  return (
    <>
      <main className="relative">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(60%_55%_at_50%_0%,rgb(255_255_255/0.08),transparent_75%)]" />
        <section className="relative mx-auto max-w-6xl px-5 pt-36 pb-14 sm:pt-44">
          <p className="flex items-center gap-2.5 text-sm font-medium text-white/50">
            <span aria-hidden className="size-1.5 -skew-x-[14deg] bg-white shadow-[0_0_8px_#fff]" />
            {t("nav.products")}
          </p>
          <div className="mt-5 grid items-end gap-6 md:grid-cols-[1.4fr_1fr]">
            <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-6xl">{t("productsPage.title")}</h1>
            <p className="max-w-md text-[15px] leading-relaxed text-pretty text-white/55 md:justify-self-end md:text-right">{t("productsPage.desc")}</p>
          </div>
        </section>

        <section aria-label={t("nav.products")} className="relative mx-auto max-w-6xl px-5 pb-16">
          {present.length > 1 && (
            <ToggleGroup
              type="single"
              value={picked}
              onValueChange={(v) => v && setPicked(v as typeof picked)}
              spacing={2.5}
              aria-label={t("productsPage.filter")}
              className="mb-8 flex-wrap"
            >
              {(["all", ...present] as const).map((c) => {
                const on = picked === c;
                return (
                  <ToggleGroupItem
                    key={c}
                    value={c}
                    className={`${FOCUS} relative isolate h-auto rounded-none bg-transparent px-3.5 py-2 text-[13px] duration-300 hover:bg-transparent data-[state=on]:bg-transparent ${on ? "text-black hover:text-black" : "text-white/60 hover:text-white"}`}
                  >
                    <span aria-hidden className={`${SLANT} ${on ? "bg-white" : "bg-white/[0.04] ring-1 ring-white/12"}`} />
                    {c === "all" ? t("productsPage.all") : t(`productsPage.categories.${c}`)}
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>
          )}
          <ul className="grid gap-4 md:grid-cols-2">
            {shown.map((p, i) => {
              // The lead featured product (or a lone one) spans the row.
              const wide = shown.length === 1 || (i === 0 && !!p.meta.featured);
              return (
                <li key={p.slug} className={`reveal ${wide ? "md:col-span-2" : ""}`}>
                  <ProductCard product={p} wide={wide} />
                </li>
              );
            })}
          </ul>
        </section>
        <Cta />
      </main>
      <SiteFooter />
      <SiteHeader />
    </>
  );
}
