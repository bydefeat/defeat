import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { SiteHeader } from "~/components/site-header";
import { ArrowIcon } from "~/components/icons";
import { SERVICE_SLUGS } from "~/config/pages";
import { pageMeta } from "~/config/site";
import { FOCUS, spotlight } from "~/features/hero/hero";
import { Cta, SiteFooter } from "~/features/home/cta";
import { ART_FRAME, ServicePoints, pad } from "~/features/services/parts";
import { SERVICES } from "~/features/services/services";
import vi from "~/locales/vi.json";

export const meta = () => pageMeta({ title: vi.nav.services, description: vi.servicesPage.desc, path: "/services" });

export default function Services() {
  const { t } = useTranslation();
  return (
    <>
      <main className="overflow-x-clip">
        <section className="relative mx-auto max-w-6xl px-5 pt-36 pb-16 sm:pt-44">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-[34rem] bg-[radial-gradient(60%_50%_at_30%_30%,rgb(255_255_255/0.08),transparent_70%)]" />
          <p className="flex items-center gap-3 text-sm font-medium text-white/50">
            <span aria-hidden className="size-1.5 -skew-x-[14deg] bg-white shadow-[0_0_8px_#fff]" />
            {t("nav.services")}
          </p>
          <h1 className="mt-5 max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-6xl">{t("servicesPage.title")}</h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-pretty text-white/55 sm:text-lg">{t("servicesPage.desc")}</p>

          <nav aria-label={t("servicesPage.all")} className="mt-14">
            <ol className="grid border-t border-white/10 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICE_SLUGS.map((slug, i) => (
                <li key={slug} className="border-b border-white/10">
                  <a href={`#${slug}`} className={`${FOCUS} group flex items-center gap-4 py-4 pr-2 text-white/60 transition-colors hover:text-white`}>
                    <span className="text-xs font-semibold text-white/35 tabular-nums">{pad(i)}</span>
                    <span className="flex-1 text-[15px] font-medium">{t(`services.${SERVICES[slug].key}.title`)}</span>
                    <ArrowIcon aria-hidden className="size-3.5 rotate-90 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </section>

        <ol className="mx-auto grid max-w-6xl gap-24 px-5 pt-10 pb-12 sm:gap-32">
          {SERVICE_SLUGS.map((slug, i) => {
            const { key, art: Art } = SERVICES[slug];
            const flip = i % 2 === 1;
            return (
              <li key={slug} id={slug} className={`reveal grid scroll-mt-28 items-center gap-8 lg:gap-16 ${flip ? "lg:grid-cols-[1fr_1.15fr]" : "lg:grid-cols-[1.15fr_1fr]"}`}>
                <Link
                  to={`/services/${slug}`}
                  tabIndex={-1}
                  aria-hidden
                  onPointerMove={spotlight}
                  className={`group block ${flip ? "lg:order-2" : ""}`}
                >
                  <Card className="relative gap-0 rounded-3xl bg-white/[0.03] p-2 ring-white/10 transition-colors duration-500 group-hover:bg-white/[0.05]">
                    <span className="dotfield pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <div className={`${ART_FRAME} aspect-[300/192]`}>
                      <Art />
                    </div>
                  </Card>
                </Link>
                <div className={flip ? "lg:order-1" : ""}>
                  <p className="text-sm font-semibold text-white/40 tabular-nums">
                    {pad(i)} <span className="text-white/20">/ {pad(SERVICE_SLUGS.length - 1)}</span>
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">{t(`services.${key}.title`)}</h2>
                  <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-pretty text-white/60 sm:text-base">{t(`services.${key}.desc`)}</p>
                  <p className="mt-7 text-xs font-semibold tracking-wide text-white/40 uppercase">{t("servicesPage.included")}</p>
                  <ServicePoints slug={slug} className="mt-3 max-w-lg" />
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button asChild variant={i === 0 ? "brand" : "brand-outline"} size="pill">
                      <Link to={`/services/${slug}`}>
                        {t("servicesPage.detail")}
                        <span className="sr-only">: {t(`services.${key}.title`)}</span>
                        <ArrowIcon aria-hidden className="size-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <Cta />
      </main>
      <SiteFooter />
      <SiteHeader />
    </>
  );
}
