import { readGroups } from "@defeat/docs-kit/content";
import { DocsLayout, pageMeta } from "@defeat/docs-kit/docs-layout";
import { site } from "~/config/site";
import type { Route } from "./+types/layout";

export const loader = () => readGroups();

export const meta = ({ loaderData, location }: Route.MetaArgs) => pageMeta(site, loaderData, location.pathname);

export default function Layout({ loaderData }: Route.ComponentProps) {
  return <DocsLayout site={site} groups={loaderData} />;
}
