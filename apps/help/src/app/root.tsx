import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { DocsError, docsLinks } from "@defeat/docs-kit/document";
import { site } from "~/config/site";
import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = docsLinks;

// Always dark, like defeat.vn (docs-kit's DocsDocument follows the system theme instead).
export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.locale} className="dark">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-dvh bg-black text-white antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <DocsError error={error} />;
}
