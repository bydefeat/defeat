import { Outlet } from "react-router";
import { DocsDocument, DocsError, docsLinks } from "@defeat/docs-kit/document";
import { site } from "~/config/site";
import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = docsLinks;

export function Layout({ children }: { children: React.ReactNode }) {
  return <DocsDocument lang={site.locale}>{children}</DocsDocument>;
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <DocsError error={error} />;
}
