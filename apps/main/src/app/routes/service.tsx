import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@defeat/ui/components/breadcrumb";
import { Alert, AlertDescription } from "@defeat/ui/components/alert";
import { Button } from "@defeat/ui/components/button";
import { Card, CardDescription } from "@defeat/ui/components/card";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { Route } from "./+types/service";
import { ArrowIcon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { SERVICE_SLUGS } from "~/config/pages";
import { pageMeta } from "~/config/site";
import { Cta, SiteFooter } from "~/features/home/cta";
import { mdxComponents, Prose } from "~/features/mdx/prose";
import { Toc } from "~/features/mdx/toc";
import { ART_FRAME, ServiceCard, ServicePoints, pad } from "~/features/services/parts";
import { isServiceSlug, serviceContent, SERVICES } from "~/features/services/services";
import { useLocale } from "~/lib/i18n";
import vi from "~/locales/vi.json";

export function loader({ params }: Route.LoaderArgs) {
  if (!isServiceSlug(params.slug)) throw new Response("Not Found", { status: 404 });
  return { slug: params.slug };
}

export const meta = ({ loaderData }: Route.MetaArgs) => {
  if (!loaderData) return [];
  const s = vi.services[SERVICES[loaderData.slug].key];
  return pageMeta({ title: s.title, description: s.desc, path: `/services/${loaderData.slug}` });
};

export default function Service({ loaderData: { slug } }: Route.ComponentProps) {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const { key, art: Art } = SERVICES[slug];
  const { Content, fallback } = serviceContent(slug, locale);
  const idx = SERVICE_SLUGS.indexOf(slug);
  const others = [1, 2, 3].map((k) => SERVICE_SLUGS[(idx + k) % SERVICE_SLUGS.length]);
  const title = t(`services.${key}.title`);

  return (
    <>
      <main className="overflow-x-clip">
        <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-32 pb-16 sm:pt-40 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-[36rem] bg-[radial-gradient(55%_50%_at_70%_40%,rgb(255_255_255/0.08),transparent_70%)]" />
          <div>
            <Breadcrumb>
              <BreadcrumbList className="text-white/45">
                <BreadcrumbItem>
                  <BreadcrumbLink asChild className="hover:text-white">
                    <Link to="/">{t("nav.home")}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild className="hover:text-white">
                    <Link to="/services">{t("nav.services")}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-white/80">{title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <p className="mt-8 text-sm font-semibold text-white/40 tabular-nums">
              {pad(idx)} <span className="text-white/20">/ {pad(SERVICE_SLUGS.length - 1)}</span>
            </p>
            <h1 className="mt-3 text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-6xl">{title}</h1>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-pretty text-white/60 sm:text-lg">{t(`services.${key}.desc`)}</p>
            <ServicePoints slug={slug} className="mt-8 max-w-lg" />
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild variant="brand" size="pill">
                <Link to="/contact">{t("cta.quote")}</Link>
              </Button>
              <Button asChild variant="brand-outline" size="pill">
                <Link to="/services">{t("servicesPage.all")}</Link>
              </Button>
            </div>
          </div>
          <Card className="beam relative gap-0 overflow-visible rounded-3xl bg-white/[0.03] p-2 shadow-[0_0_80px_-20px_rgb(255_255_255/0.25)] ring-white/10">
            <div className={`${ART_FRAME} aspect-[300/192]`}>
              <Art />
            </div>
          </Card>
        </section>

        <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-8 pb-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <Prose className="max-w-3xl">
            {fallback && (
              <Alert role="note" className="mb-10 flex items-center gap-3 rounded-2xl border-0 bg-white/[0.04] px-4 py-3 ring-1 ring-white/10">
                <span aria-hidden className="h-3 w-1 shrink-0 -skew-x-[14deg] bg-white" />
                <AlertDescription className="text-white/65">{t("servicesPage.fallback")}</AlertDescription>
              </Alert>
            )}
            <div lang={fallback ? "en" : undefined}>
              <Content components={mdxComponents} />
            </div>
          </Prose>
          <aside className="hidden lg:block">
            <div className="sticky top-28 grid gap-8">
              <Toc label={t("servicesPage.toc")} deps={`${slug}-${locale}`} />
              <Card className="gap-0 rounded-3xl bg-white/[0.03] p-5 text-base ring-white/10">
                <p className="font-semibold text-white">{t("servicesPage.asideTitle")}</p>
                <CardDescription className="mt-2 leading-relaxed text-pretty text-white/55">{t("servicesPage.asideDesc")}</CardDescription>
                <Button asChild variant="brand" size="pill" className="mt-5 h-10 w-full px-4">
                  <Link to="/contact">
                    {t("cta.quote")}
                    <ArrowIcon aria-hidden className="size-4" />
                  </Link>
                </Button>
              </Card>
            </div>
          </aside>
        </div>

        <section aria-labelledby="others" className="mx-auto max-w-6xl px-5 pt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="others" className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t("servicesPage.others")}
            </h2>
            <Button asChild variant="brand-outline" size="pill">
              <Link to="/services">
                {t("servicesPage.all")}
                <ArrowIcon aria-hidden className="size-4" />
              </Link>
            </Button>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {others.map((s) => (
              <li key={s}>
                <ServiceCard slug={s} />
              </li>
            ))}
          </ul>
        </section>
        <Cta />
      </main>
      <SiteFooter />
      <SiteHeader />
    </>
  );
}
