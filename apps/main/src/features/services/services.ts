import type { MDXContent } from "mdx/types";
import { SERVICE_SLUGS } from "~/config/pages";
import { MobileArt, SoftwareArt, WebArt } from "~/features/hero/service-art";
import { CloudArt, SourceArt, TeamArt } from "~/features/home/more-art";

export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

/** Slug → key of the `services.*` locale entry and its illustration. Order follows SERVICE_SLUGS. */
export const SERVICES = {
  "custom-software": { key: "software", art: SoftwareArt },
  "web-development": { key: "web", art: WebArt },
  "mobile-apps": { key: "mobile", art: MobileArt },
  "dedicated-team": { key: "team", art: TeamArt },
  "source-code-solutions": { key: "source", art: SourceArt },
  "cloud-devops": { key: "cloud", art: CloudArt },
} as const satisfies Record<ServiceSlug, unknown>;

export const isServiceSlug = (s: unknown): s is ServiceSlug => SERVICE_SLUGS.includes(s as ServiceSlug);

// shortcut: eager glob bundles all 12 MDX files (~60 KB raw) into the detail route; switch to lazy glob + Suspense if content grows.
const mods = import.meta.glob<{ default: MDXContent }>("../../content/services/*/*.mdx", { eager: true });

/** Long-form content exists in vi and en only; other locales get en with `fallback: true`. */
export function serviceContent(slug: ServiceSlug, locale: string) {
  const lang = locale === "vi" ? "vi" : "en";
  return { Content: mods[`../../content/services/${lang}/${slug}.mdx`].default, fallback: locale !== lang };
}
