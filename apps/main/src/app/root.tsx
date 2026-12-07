import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import type { Route } from "./+types/root";
import { Toaster } from "@defeat/ui/components/sonner";
import { TooltipProvider } from "@defeat/ui/components/tooltip";
import { useRef, useState } from "react";
import { SiteHeader } from "~/components/site-header";
import { site } from "~/config/site";
import { SiteFooter } from "~/features/home/cta";
import { IntroContext, LogoIntro } from "~/features/intro/logo-intro";
import { useLenis } from "~/hooks/use-lenis";
import { useOffscreenPause } from "~/hooks/use-offscreen-pause";
import { useRestoreLocale } from "~/lib/i18n";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/manifest.webmanifest" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.locale} className="dark">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content={site.themeColor} />
        <meta name="color-scheme" content="dark" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="application-name" content={site.name} />
        <meta name="apple-mobile-web-app-title" content={site.name} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

// Header, footer and intro live here so they persist across client navigation:
// the intro plays once per full page load, on whichever route was loaded.
export default function App() {
  useLenis();
  useRestoreLocale();
  useOffscreenPause();
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);
  const logoRef = useRef<SVGSVGElement>(null);
  return (
    <TooltipProvider>
      <IntroContext value={{ revealed, done }}>
        <SiteHeader logoRef={logoRef} ready={done} />
        <Outlet />
        <SiteFooter />
        {!done && <LogoIntro target={logoRef} onReveal={() => setRevealed(true)} onDone={() => setDone(true)} />}
      </IntroContext>
      <Toaster theme="dark" />
    </TooltipProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const stack = import.meta.env.DEV && error instanceof Error ? error.stack : undefined;
  return (
    <TooltipProvider>
      <SiteHeader />
      <main className="mx-auto min-h-[70dvh] max-w-6xl px-5 pt-36 pb-24 sm:pt-44">
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">{notFound ? "404" : "Có lỗi xảy ra"}</h1>
        <p className="mt-4 text-white/55">{notFound ? "Không tìm thấy trang." : "Vui lòng tải lại trang."}</p>
        {stack && (
          <pre className="mt-8 w-full overflow-x-auto rounded-2xl bg-white/[0.04] p-4 text-sm ring-1 ring-white/10">
            <code>{stack}</code>
          </pre>
        )}
      </main>
      <SiteFooter />
    </TooltipProvider>
  );
}
