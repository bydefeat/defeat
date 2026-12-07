import { Card, CardContent, CardDescription } from "@defeat/ui/components/card";
import { useTranslation } from "react-i18next";
import { Link } from "~/components/link";
import { ArrowIcon } from "~/components/icons";
import { spotlight, FOCUS } from "~/features/hero/hero";
import { SERVICES, type ServiceSlug } from "~/features/services/services";

export const ART_FRAME =
  "relative overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.12),transparent_70%)] ring-1 ring-white/5";

export const pad = (i: number) => String(i + 1).padStart(2, "0");

export function ServicePoints({ slug, className = "" }: { slug: ServiceSlug; className?: string }) {
  const { t } = useTranslation();
  const key = SERVICES[slug].key;
  const points: string[] =
    key === "software" || key === "web" || key === "mobile"
      ? t(`servicesPage.points.${key}`, { returnObjects: true })
      : t(`services.${key}.points`, { returnObjects: true });
  return (
    <ul className={`divide-y divide-white/[0.06] border-y border-white/[0.06] ${className}`}>
      {points.map((p) => (
        <li key={p} className="flex items-center gap-3 py-2.5 text-sm leading-snug text-white/75">
          <span
            aria-hidden
            className="grid size-6 shrink-0 place-items-center rounded-md bg-gradient-to-b from-white/[0.09] to-white/[0.02] ring-1 ring-white/10"
          >
            <svg
              viewBox="0 0 16 16"
              className="size-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </span>
          <span className="flex-1 text-pretty">{p}</span>
        </li>
      ))}
    </ul>
  );
}

export function ServiceCard({ slug }: { slug: ServiceSlug }) {
  const { t } = useTranslation();
  const { key, art: Art, ratio } = SERVICES[slug];
  return (
    <Link to={`/services/${slug}`} onPointerMove={spotlight} className={`${FOCUS} group block h-full rounded-3xl`}>
      <Card className="relative h-full gap-0 rounded-3xl bg-white/[0.03] p-2 text-base ring-white/10 transition-colors duration-500 group-hover:bg-white/[0.05]">
        <span
          aria-hidden
          className="dotfield pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <div className={`${ART_FRAME} ${ratio} md:aspect-auto md:h-44`}>
          <Art />
        </div>
        <CardContent className="relative flex flex-1 items-start justify-between gap-4 px-3 pt-4 pb-3">
          <div>
            <h3 className="font-semibold text-white">{t(`services.${key}.title`)}</h3>
            <CardDescription className="mt-1.5 leading-relaxed text-pretty text-white/55">{t(`services.${key}.desc`)}</CardDescription>
          </div>
          <ArrowIcon className="mt-0.5 size-4 shrink-0 text-white/35 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white motion-reduce:transition-none" />
        </CardContent>
      </Card>
    </Link>
  );
}
