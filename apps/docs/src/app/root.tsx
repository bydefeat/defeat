import { RootProvider } from "fumadocs-ui/provider/react-router";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { IntroProvider } from "@defeat/ui/components/site-intro";
import { useLenis } from "@defeat/ui/hooks/use-lenis";
import { IntentLink, lazySearch } from "@defeat/ui/components/fast-nav";

import { FUMADOCS, LangProvider, strings, useLang } from "~/lib/i18n";
import type { Route } from "./+types/root";
import "./app.css";

const DocsSearch = lazySearch(() => import("~/components/search"));

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider>
      <Document>{children}</Document>
    </LangProvider>
  );
}

function Document({ children }: { children: React.ReactNode }) {
  const lang = useLang();
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <Meta />
        <Links />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <RootProvider
          search={{ SearchDialog: DocsSearch }}
          components={{ Link: IntentLink }}
          theme={{ defaultTheme: "dark" }}
          i18n={{ locale: lang, translations: FUMADOCS[lang] }}
        >
          <IntroProvider>{children}</IntroProvider>
        </RootProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useLenis({ allowNestedScroll: true, anchors: { offset: 0 } });
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const lang = useLang();
  const t = strings(lang);
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-360 flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="text-sm font-semibold text-brand">{notFound ? "404" : "Error"}</p>
      <h1 className="text-3xl font-bold tracking-tight">{notFound ? t.notFound : t.error}</h1>
      <p className="text-fd-muted-foreground">{notFound ? t.notFoundText : t.errorText}</p>
      <a href="/" className="mt-2 text-sm font-medium underline underline-offset-4">
        {t.backHome}
      </a>
    </main>
  );
}
