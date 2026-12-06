import { isRouteErrorResponse, Links, Meta, Scripts, ScrollRestoration } from "react-router";

export const docsLinks = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
];

const followSystemTheme = `matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.classList.add("dark")`;

export function DocsDocument({ lang, children }: { lang: string; children: React.ReactNode }) {
  return (
    <html lang={lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: followSystemTheme }} />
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

export function DocsError({ error }: { error: unknown }) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="mx-auto max-w-3xl p-6 pt-24">
      <h1 className="text-2xl font-semibold">{notFound ? "404" : "Có lỗi xảy ra"}</h1>
      <p className="mt-2 text-muted-foreground">{notFound ? "Không tìm thấy trang." : "Vui lòng tải lại trang."}</p>
      <a href="/" className="mt-6 inline-block underline underline-offset-4">
        Về trang chủ
      </a>
    </main>
  );
}
