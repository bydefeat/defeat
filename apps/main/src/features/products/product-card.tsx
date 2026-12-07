import { Badge } from "@defeat/ui/components/badge";
import { Card } from "@defeat/ui/components/card";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { ArrowIcon } from "~/components/icons";
import { FOCUS, spotlight } from "~/features/hero/hero";
import { formatVnd, type Product } from "~/features/products/catalog";
import { useLocale } from "~/lib/i18n";

export function Price({ amount, className = "" }: { amount?: number; className?: string }) {
  const { t } = useTranslation();
  const { locale } = useLocale();
  return amount ? (
    <p className={className}>
      <span className="block text-xs text-white/45">{t("productsPage.from")}</span>
      <span className="text-2xl font-semibold tracking-tight text-white tabular-nums">{formatVnd(amount, locale)}</span>
    </p>
  ) : (
    <p className={`text-sm font-medium text-white/70 ${className}`}>{t("productsPage.contactPrice")}</p>
  );
}

/** Whole card is one link (stretched from the title); `wide` puts the cover beside the text from md up. */
export function ProductCard({ product: { slug, meta: m }, wide }: { product: Product; wide?: boolean }) {
  const { t } = useTranslation();
  return (
    <Card
      onPointerMove={spotlight}
      className={`group relative grid h-full gap-0 rounded-3xl bg-white/[0.03] p-2 text-base ring-white/10 transition-colors duration-500 focus-within:ring-white/40 hover:bg-white/[0.05] ${wide ? "md:grid-cols-[1.35fr_1fr]" : ""}`}
    >
      <span aria-hidden className="dotfield pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      {m.cover && (
        <div className="relative overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.1),transparent_70%)] ring-1 ring-white/5">
          <img
            src={m.cover}
            alt={m.coverAlt ?? ""}
            width={1672}
            height={941}
            loading="lazy"
            decoding="async"
            className={`aspect-[1672/941] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.02] motion-reduce:transition-none ${wide ? "md:aspect-auto md:h-full md:min-h-80" : ""}`}
          />
        </div>
      )}
      <div className={`relative flex flex-col px-4 pt-5 pb-4 ${wide ? "md:px-7 md:py-7" : ""}`}>
        <div className="flex items-center gap-3">
          {m.icon && <img src={m.icon} alt="" width={40} height={40} className="size-10 rounded-xl ring-1 ring-white/10" />}
          <Badge variant="secondary" className="h-6 rounded-full border-0 bg-white/[0.05] px-2.5 text-white/60 ring-1 ring-white/10">
            {t(`productsPage.categories.${m.category}`)}
          </Badge>
        </div>
        <h2 className={`mt-5 font-semibold tracking-tight text-white ${wide ? "text-2xl sm:text-3xl" : "text-xl"}`}>
          <Link to={`/products/${slug}`} className={`${FOCUS} rounded-sm after:absolute after:inset-0 after:content-['']`}>
            {m.title}
          </Link>
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-pretty text-white/60">{m.summary}</p>
        {wide && m.features.length > 0 && (
          <ul className="mt-5 divide-y divide-white/[0.06] border-y border-white/[0.06]">
            {m.features.slice(0, 4).map((f) => (
              <li key={f} className="flex items-center gap-3 py-2.5 text-[13px] leading-snug text-white/70">
                <span aria-hidden className="size-1.5 shrink-0 -skew-x-[14deg] bg-white/70" />
                {f}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <Price amount={m.listPriceVnd} />
          <span aria-hidden className="flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors group-hover:text-white">
            {t("productsPage.detail")}
            <ArrowIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          </span>
        </div>
      </div>
    </Card>
  );
}
