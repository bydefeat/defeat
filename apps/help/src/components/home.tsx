import { Badge } from "@defeat/ui/components/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@defeat/ui/components/card";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@defeat/ui/components/item";
import { Link } from "react-router";
import { SupportCta } from "~/components/chrome";
import { ArrowIcon } from "~/components/icons";
import { SearchTrigger } from "~/components/search";
import { SpaceIcon } from "~/components/sidebar";
import type { Space } from "~/lib/help";

export const CARD =
  "h-full rounded-[22px] bg-white/[0.03] ring-white/10 transition-colors group-hover:bg-white/[0.06] group-hover:ring-white/20 motion-reduce:transition-none";
export const CARD_LINK = "group block h-full rounded-[22px] outline-none focus-visible:ring-2 focus-visible:ring-white/50";

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-sm font-medium text-white/45">
      {children}
    </h2>
  );
}

function SpaceCard({ space, large }: { space: Space; large?: boolean }) {
  return (
    <Link to={"/" + space.slug} className={CARD_LINK}>
      <Card className={`${CARD} gap-5`}>
        <CardHeader className={large ? "flex items-start gap-4" : "flex items-start gap-3"}>
          <SpaceIcon space={space} size={large ? "lg" : "md"} />
          <div className="min-w-0 space-y-1.5">
            <CardTitle className={`${large ? "text-lg" : "text-base"} font-semibold tracking-tight text-white`}>{space.title}</CardTitle>
            <CardDescription className="line-clamp-2 leading-relaxed text-white/55">{space.description}</CardDescription>
          </div>
        </CardHeader>
        {large && (
          <CardContent className="flex flex-wrap gap-1.5">
            {space.sections.map((s) => (
              <Badge key={s.slug} variant="outline" className="border-white/12 text-white/60">
                {s.title}
              </Badge>
            ))}
          </CardContent>
        )}
        <CardFooter className="mt-auto justify-between border-white/10 bg-transparent text-xs text-white/40">
          {space.articles.length} bài viết
          <ArrowIcon className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:text-white motion-reduce:transition-none" />
        </CardFooter>
      </Card>
    </Link>
  );
}

export function ArticleItem({ to, title, description, meta }: { to: string; title: string; description?: string; meta?: string }) {
  return (
    <Item asChild size="sm" className="rounded-xl hover:bg-white/[0.05] focus-visible:ring-white/50 [a]:hover:bg-white/[0.05]">
      <Link to={to}>
        <ItemContent className="min-w-0">
          {meta && <span className="text-[11px] text-white/40">{meta}</span>}
          <ItemTitle className="text-white/85">{title}</ItemTitle>
          {description && <ItemDescription className="line-clamp-1 text-white/45">{description}</ItemDescription>}
        </ItemContent>
        <ItemActions>
          <ArrowIcon className="size-4 text-white/30" />
        </ItemActions>
      </Link>
    </Item>
  );
}

export function Home({ spaces, title, description }: { spaces: Space[]; title?: string; description?: string }) {
  const products = spaces.filter((s) => s.kind === "product");
  const services = spaces.filter((s) => s.kind === "service");
  const general = spaces.filter((s) => s.kind === "general");
  const popular = spaces.flatMap((s) => s.articles).filter((a) => a.popular);

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="relative isolate overflow-hidden px-5 pt-20 pb-16 text-center sm:pt-28 sm:pb-24">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_50%_0%,rgb(255_255_255/0.09),transparent_70%)]" />
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(circle,rgb(255_255_255/0.22)_1px,transparent_1.4px)] [mask-image:radial-gradient(50%_100%_at_50%_0%,#000,transparent)] bg-[size:7px_12px]"
        />
        <p className="text-xs font-medium tracking-[0.2em] text-white/45 uppercase">Trung tâm trợ giúp DEFEAT</p>
        <h1 className="mx-auto mt-5 max-w-3xl text-[2.2rem] leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {description && (
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-pretty text-white/55 sm:text-base">{description}</p>
        )}
        <div className="mx-auto mt-10 max-w-xl">
          <SearchTrigger large />
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-5 sm:px-8">
        {products.length > 0 && (
          <section aria-labelledby="products">
            <Heading id="products">Sản phẩm</Heading>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {products.map((s) => (
                <li key={s.slug}>
                  <SpaceCard space={s} large />
                </li>
              ))}
            </ul>
          </section>
        )}

        {services.length > 0 && (
          <section aria-labelledby="services">
            <Heading id="services">Dịch vụ</Heading>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <li key={s.slug}>
                  <SpaceCard space={s} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {general.map((space) => (
          <section key={space.slug} aria-labelledby={`space-${space.slug}`}>
            <Heading id={`space-${space.slug}`}>Chủ đề chung</Heading>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {space.sections.map((sec) => (
                <li key={sec.slug}>
                  <Card className="h-full gap-2 rounded-[22px] bg-white/[0.03] ring-white/10">
                    <CardHeader>
                      <CardTitle className="font-semibold text-white">
                        <Link
                          to={`/${space.slug}#${sec.slug}`}
                          className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white/50"
                        >
                          {sec.title}
                        </Link>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-2">
                      <ul>
                        {sec.articles.map((a) => (
                          <li key={a.slug}>
                            <ArticleItem to={"/" + a.slug} title={a.title} />
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {popular.length > 0 && (
          <section aria-labelledby="popular">
            <Heading id="popular">Bài viết phổ biến</Heading>
            <ul className="mt-5 grid gap-1 sm:grid-cols-2">
              {popular.map((a) => (
                <li key={a.slug}>
                  <ArticleItem to={"/" + a.slug} title={a.title} description={a.description} meta={`${a.space.title} · ${a.section}`} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <SupportCta />
      </div>
    </main>
  );
}
