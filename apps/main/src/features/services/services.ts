import type { MDXContent } from "mdx/types";
import { SERVICE_SLUGS } from "~/config/pages";
import { MobileArt, SoftwareArt, WebArt } from "~/features/hero/service-art";
import { CloudArt, SourceArt, TeamArt } from "~/features/home/more-art";

export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

export const SERVICES = {
  "custom-software": { key: "software", art: SoftwareArt, ratio: "aspect-[300/192]" },
  "web-development": { key: "web", art: WebArt, ratio: "aspect-[300/192]" },
  "mobile-apps": { key: "mobile", art: MobileArt, ratio: "aspect-[300/192]" },
  "dedicated-team": { key: "team", art: TeamArt, ratio: "aspect-[480/192]" },
  "source-code-solutions": { key: "source", art: SourceArt, ratio: "aspect-[320/192]" },
  "cloud-devops": { key: "cloud", art: CloudArt, ratio: "aspect-[600/200]" },
} as const satisfies Record<ServiceSlug, unknown>;

export const isServiceSlug = (s: unknown): s is ServiceSlug => SERVICE_SLUGS.includes(s as ServiceSlug);

const mods = import.meta.glob<{ default: MDXContent }>("../../content/services/*/*.mdx", { eager: true });

export function serviceContent(slug: ServiceSlug, locale: string) {
  const lang = locale === "vi" ? "vi" : "en";
  return { Content: mods[`../../content/services/${lang}/${slug}.mdx`].default, fallback: locale !== lang };
}
