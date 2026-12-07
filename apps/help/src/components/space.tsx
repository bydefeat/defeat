import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@defeat/ui/components/card";
import { Link } from "react-router";
import { Crumbs } from "~/components/article";
import { SupportCta } from "~/components/chrome";
import { ArticleItem } from "~/components/home";
import { ArrowIcon } from "~/components/icons";
import { SearchTrigger } from "~/components/search";
import { SpaceIcon } from "~/components/sidebar";
import { KINDS, type Space } from "~/lib/help";

export function SpaceLanding({ space, children }: { space: Space; children: React.ReactNode }) {
  const first = space.articles[0];
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_20%_0%,rgb(255_255_255/0.08),transparent_70%)]" />
        <div className="mx-auto max-w-6xl px-5 pt-10 pb-12 sm:px-8 sm:pt-14">
          <Crumbs space={space} />
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start">
            <SpaceIcon space={space} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-white/12 text-white/60">
                  {KINDS.find((k) => k.kind === space.kind)?.label}
                </Badge>
                <Badge variant="outline" className="border-white/12 text-white/60">
                  {space.articles.length} bài viết
                </Badge>
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">{space.title}</h1>
              {space.description && <p className="mt-3 max-w-2xl leading-relaxed text-pretty text-white/55">{space.description}</p>}
              <div className="mt-7 flex max-w-xl flex-col gap-3 sm:flex-row sm:items-center">
                <SearchTrigger scope={space} className="sm:flex-1" />
                {first && (
                  <Button asChild variant="brand" size="pill" className="h-9">
                    <Link to={"/" + first.slug}>
                      Bắt đầu đọc
                      <ArrowIcon />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-5 pt-12 sm:px-8">
        <div id="article" className="max-w-3xl empty:hidden">
          {children}
        </div>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {space.sections.map((s) => (
            <li key={s.slug} id={s.slug} className="scroll-mt-24">
              <Card className="h-full gap-3 rounded-[22px] bg-white/[0.03] ring-white/10">
                <CardHeader>
                  <CardTitle className="font-semibold text-white">{s.title}</CardTitle>
                  <CardDescription className="text-white/45">{s.articles.length} bài viết</CardDescription>
                </CardHeader>
                <CardContent className="px-2">
                  <ul>
                    {s.articles.map((a) => (
                      <li key={a.slug}>
                        <ArticleItem to={"/" + a.slug} title={a.title} description={a.description} />
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
        <SupportCta />
      </div>
    </main>
  );
}
