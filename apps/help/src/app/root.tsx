import { RootProvider } from "fumadocs-ui/provider/react-router";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { IntroProvider } from "@defeat/ui/components/site-intro";
import { IntentLink, lazySearch } from "@defeat/ui/components/fast-nav";

import NotFound from "~/components/not-found";
import { useLenis } from "@defeat/ui/hooks/use-lenis";
import type { Route } from "./+types/root";
import "./app.css";

const HelpSearch = lazySearch(() => import("~/components/search"));

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
];

const translations = {
  "Search(search trigger)": "Tìm bài viết",
  "Search(search dialog)": "Tìm bài viết",
  "No results found(search dialog)": "Không tìm thấy kết quả",
  "Search failed(search dialog)": "Tìm kiếm lỗi",
  "On this page(table of contents)": "Trong trang này",
  "Table of Contents(inline table of contents)": "Mục lục",
  "No Headings(table of contents)": "Không có mục nào",
  "Next Page(pagination)": "Bài sau",
  "Previous Page(pagination)": "Bài trước",
  "Last updated on(page footer)": "Cập nhật lần cuối",
  "Hide Sidebar(sidebar)": "Ẩn thanh bên",
  "Show Sidebar(sidebar)": "Hiện thanh bên",
  "Collapse Sidebar(sidebar)(aria-label)": "Thu gọn thanh bên",
  "Open Sidebar(sidebar)(aria-label)": "Mở thanh bên",
  "Close Sidebar(sidebar)(aria-label)": "Đóng thanh bên",
  "Open Sidebar(aria-label)": "Mở thanh bên",
  "Close Sidebar(aria-label)": "Đóng thanh bên",
  "Open Search(search trigger)(aria-label)": "Mở tìm kiếm",
  "Close Search(search dialog)(aria-label)": "Đóng tìm kiếm",
  "Toggle Menu(home layout header)(aria-label)": "Mở menu",
  "Skip to Content(skip link)": "Bỏ qua đến nội dung",
  "Page Not Found(404 not found page)": "Không tìm thấy trang",
  "Back to Home(404 not found page)": "Về trang chủ",
  "The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.(404 not found page)":
    "Trang bạn tìm có thể đã bị xoá, đổi tên hoặc tạm thời không truy cập được.",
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
      <body className="flex min-h-screen flex-col antialiased">
        <RootProvider
          search={{ SearchDialog: HelpSearch }}
          components={{ Link: IntentLink }}
          theme={{ defaultTheme: "dark", hotKey: false }}
          i18n={{ locale: "vi", translations }}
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
  useLenis({ allowNestedScroll: true, anchors: false });
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  const stack = import.meta.env.DEV && error instanceof Error ? error.stack : undefined;
  return (
    <main className="mx-auto w-full max-w-(--fd-layout-width) p-8 pt-16">
      <h1 className="text-2xl font-semibold">Có lỗi xảy ra</h1>
      <p className="mt-2 text-fd-muted-foreground">Vui lòng tải lại trang.</p>
      {stack && (
        <pre className="mt-6 overflow-x-auto rounded-lg border p-4 text-sm">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
