import { Alert, AlertDescription } from "@defeat/ui/components/alert";
import { AspectRatio } from "@defeat/ui/components/aspect-ratio";
import { Badge } from "@defeat/ui/components/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@defeat/ui/components/breadcrumb";
import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { useTranslation } from "react-i18next";
import { Link } from "~/components/link";
import type { Route } from "./+types/product";
import { ArrowIcon } from "~/components/icons";
import { pageMeta, site } from "~/config/site";
import { FOCUS } from "~/features/hero/hero";
import { Cta } from "~/features/home/cta";
import { Stack } from "~/features/mdx/blocks";
import { mdxComponents, Prose } from "~/features/mdx/prose";
import { Toc } from "~/features/mdx/toc";
import { getProduct } from "~/features/products/catalog";
import { Price } from "~/features/products/product-card";
import { useLocale } from "~/lib/i18n";
import vi from "~/locales/vi.json";

export const loader = ({ params }: Route.LoaderArgs) => {
  if (!getProduct(params.slug, "vi")) throw new Response("Not Found", { status: 404 });
  return null;
};

export const meta = ({ params }: Route.MetaArgs) => {
  const p = getProduct(params.slug, "vi");
  if (!p) return [{ title: `404 | ${site.name}` }];
  const m = p.meta;
  const url = `${site.url}/products/${p.slug}`;
  return [
    ...pageMeta({ title: m.title, description: m.summary, path: `/products/${p.slug}` }),
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: m.title,
        description: m.summary,
        url,
        ...(m.cover && { image: new URL(m.cover, site.url).href }),
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        publisher: { "@id": `${site.url}/#organization` },
        ...(m.listPriceVnd && {
          offers: { "@type": "Offer", price: m.listPriceVnd, priceCurrency: "VND", availability: "https://schema.org/InStock", url },
        }),
      },
    },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: vi.nav.products, item: `${site.url}/products` },
          { "@type": "ListItem", position: 3, name: m.title, item: url },
        ],
      },
    },
  ];
};

export default function Product({ params }: Route.ComponentProps) {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const { meta: m, Content, fallback, slug } = getProduct(params.slug, locale)!;

  const actions = (
    <>
      <Button asChild variant="brand" size="pill">
        <Link to="/contact">{t("productsPage.quote")}</Link>
      </Button>
      {m.demoUrl && (
        <Button asChild variant="brand-outline" size="pill">
          <a href={m.demoUrl} target="_blank" rel="noopener">
            {t("productsPage.demo")}
            <ArrowIcon className="size-4" />
          </a>
        </Button>
      )}
    </>
  );

  return (
    <>
      <main className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[48rem] bg-[radial-gradient(60%_55%_at_50%_0%,rgb(255_255_255/0.09),transparent_75%)]"
        />

        <section className="relative mx-auto max-w-6xl px-5 pt-32 sm:pt-40">
          <Breadcrumb aria-label={t("productsPage.breadcrumb")}>
            <BreadcrumbList className="text-white/45">
              <BreadcrumbItem>
                <BreadcrumbLink asChild className={`${FOCUS} rounded-sm hover:text-white`}>
                  <Link to="/products">{t("nav.products")}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-white/80">{m.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                {m.icon && <img src={m.icon} alt="" width={56} height={56} className="size-14 rounded-2xl ring-1 ring-white/10" />}
                <Badge variant="secondary" className="h-6 rounded-full border-0 bg-white/[0.05] px-3 text-white/60 ring-1 ring-white/10">
                  {t(`productsPage.categories.${m.category}`)}
                </Badge>
              </div>
              <h1 className="mt-6 text-4xl leading-[1.05] font-semibold tracking-tight text-balance text-white sm:text-6xl">{m.title}</h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-pretty text-white/60 sm:text-lg">{m.summary}</p>
            </div>
            <div className="flex flex-col gap-5 lg:items-end lg:text-right">
              <Price amount={m.listPriceVnd} />
              <div className="flex flex-wrap gap-2.5 lg:justify-end">{actions}</div>
            </div>
          </div>

          {m.cover && (
            <Card className="mt-14 gap-0 rounded-[28px] bg-white/[0.03] p-2 ring-white/10">
              <AspectRatio ratio={1672 / 941}>
                <img
                  src={m.cover}
                  alt={m.coverAlt ?? m.title}
                  width={1672}
                  height={941}
                  fetchPriority="high"
                  className="size-full rounded-[22px] object-cover"
                />
              </AspectRatio>
            </Card>
          )}
        </section>

        {(m.features.length > 0 || m.techStack.length > 0) && (
          <section className="relative mx-auto mt-4 grid max-w-6xl gap-4 px-5 md:grid-cols-[1.5fr_1fr]">
            {m.features.length > 0 && (
              <Card className="reveal block rounded-3xl bg-white/[0.03] p-6 text-base ring-white/10 sm:p-7">
                <h2 className="font-semibold text-white">{t("productsPage.features")}</h2>
                <ul className="mt-4 grid gap-x-6 sm:grid-cols-2">
                  {m.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 border-b border-white/[0.06] py-2.5 text-sm leading-snug text-white/70">
                      <svg
                        aria-hidden
                        viewBox="0 0 16 16"
                        className="mt-px size-3.5 shrink-0 text-white"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m3.5 8.5 3 3 6-7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            {m.techStack.length > 0 && (
              <Card className="reveal block rounded-3xl bg-white/[0.03] p-6 text-base ring-white/10 sm:p-7">
                <h2 className="font-semibold text-white">{t("productsPage.techStack")}</h2>
                <Stack items={m.techStack.join(", ")} />
              </Card>
            )}
          </section>
        )}

        <section className="relative mx-auto grid max-w-6xl gap-12 px-5 pt-20 pb-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <Prose>
            {fallback && (
              <Alert role="note" className="mb-10 rounded-2xl border-0 bg-white/[0.04] px-5 py-4 ring-1 ring-white/10">
                <AlertDescription className="text-white/65">{t("productsPage.fallback")}</AlertDescription>
              </Alert>
            )}
            <Content components={mdxComponents} />
          </Prose>
          <aside className="hidden lg:block">
            <div className="sticky top-28 grid gap-8">
              <Toc label={t("productsPage.toc")} deps={`${slug}-${locale}`} />
              <Card className="grid gap-4 rounded-3xl bg-white/[0.03] p-5 text-base ring-white/10">
                <p className="font-semibold text-white">{m.title}</p>
                <Price amount={m.listPriceVnd} />
                <div className="grid gap-2.5">{actions}</div>
              </Card>
            </div>
          </aside>
        </section>

        <div className="relative mx-auto max-w-6xl px-5">
          <Link
            to="/products"
            className={`${FOCUS} inline-flex items-center gap-2 rounded-sm text-sm font-medium text-white/55 transition-colors hover:text-white`}
          >
            <ArrowIcon className="size-4 -rotate-135" />
            {t("productsPage.allProducts")}
          </Link>
        </div>
        <Cta />
      </main>
    </>
  );
}
