import { Card, CardContent } from "@defeat/ui/components/card";
import { useTranslation } from "react-i18next";
import { spotlight } from "~/features/hero/hero";
import { AgileArt, HandoverArt, QuoteArt, SetupArt, StackArt, SupportArt } from "~/features/home/commit-art";

const ITEMS = [
  { key: "source", art: HandoverArt, span: "md:col-span-3" },
  { key: "quote", art: QuoteArt, span: "md:col-span-3" },
  { key: "agile", art: AgileArt, span: "md:col-span-2" },
  { key: "setup", art: SetupArt, span: "md:col-span-2" },
  { key: "support", art: SupportArt, span: "md:col-span-2" },
] as const;

export function Commit() {
  const { t } = useTranslation();
  return (
    <section id="commit" className="relative z-10 mx-auto max-w-6xl px-5 pt-16 pb-28">
      <h2 className="mx-auto max-w-3xl text-center text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
        {t("commit.title")}
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-[15px] leading-relaxed text-pretty text-white/55">{t("commit.desc")}</p>
      <div className="mt-14 grid gap-4 md:grid-cols-6">
        {ITEMS.map(({ key, art: Art, span }) => (
          <Card
            key={key}
            onPointerMove={spotlight}
            className={`group relative gap-0 rounded-3xl bg-white/[0.03] p-2 ring-white/10 transition-colors duration-500 hover:bg-white/[0.05] ${span}`}
          >
            <span
              aria-hidden
              className="dotfield pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
            <div className="relative h-56 overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.1),transparent_70%)] ring-1 ring-white/5">
              <Art />
            </div>
            <CardContent className="relative px-4 pt-5 pb-4">
              <h3 className="text-lg font-semibold text-white">{t(`commit.items.${key}.title`)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/60">{t(`commit.items.${key}.desc`)}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function Stack() {
  const { t } = useTranslation();
  return (
    <section id="stack" className="relative z-10 mx-auto max-w-6xl px-5 pt-16 pb-10">
      <h2 className="mx-auto max-w-3xl text-center text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
        {t("stack.title")}
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-[15px] leading-relaxed text-pretty text-white/55">{t("stack.desc")}</p>
      <div className="mt-4">
        <StackArt />
      </div>
    </section>
  );
}
