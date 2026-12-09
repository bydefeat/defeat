import { RootProvider } from "fumadocs-ui/provider/react-router";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { IntroProvider } from "@defeat/ui/components/site-intro";
import IoSearch from "~/components/search";
import { useLenis } from "@defeat/ui/hooks/use-lenis";
import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
];

const translations = {
  "Search(search dialog)": "Tìm trong IO",
  "No results found(search dialog)": "Không tìm thấy kết quả",
  "Search failed(search dialog)": "Tìm kiếm lỗi",
  "Close Search(search dialog)(aria-label)": "Đóng tìm kiếm",
  "Copy Text(code block)(aria-label)": "Sao chép",
  "Copied Text(code block)(aria-label)": "Đã sao chép",
  "Copy Anchor Link(heading anchor)(aria-label)": "Sao chép liên kết",
  "Copied Anchor Link(heading anchor)(aria-label)": "Đã sao chép liên kết",
};

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <Meta />
        <Links />
      </head>
      <body className="antialiased">
        <RootProvider search={{ SearchDialog: IoSearch }} theme={{ defaultTheme: "dark" }} i18n={{ locale: "vi", translations }}>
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
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-360 flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="text-sm font-semibold text-brand">{notFound ? "404" : "Lỗi"}</p>
      <h1 className="text-3xl font-bold tracking-tight">{notFound ? "Không tìm thấy trang" : "Có lỗi xảy ra"}</h1>
      <p className="text-fd-muted-foreground">{notFound ? "Trang có thể đã bị đổi tên hoặc gỡ bỏ." : "Vui lòng tải lại trang."}</p>
      <a href="/" className="mt-2 text-sm font-medium underline underline-offset-4">
        Về trang chủ IO
      </a>
    </main>
  );
}
