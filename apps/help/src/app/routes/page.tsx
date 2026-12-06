import { DocsPage } from "@defeat/docs-kit/docs-page";
import { pageMeta } from "@defeat/docs-kit/content";
import { site } from "~/config/site";
import { pages } from "~/content";
import type { Route } from "./+types/page";

export const meta = ({ params }: Route.MetaArgs) => pageMeta(site, pages, params["*"] ?? "");

export default function Page({ params }: Route.ComponentProps) {
  return <DocsPage site={site} pages={pages} slug={params["*"] ?? ""} />;
}
