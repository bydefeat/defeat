import { Button } from "@defeat/ui/components/button";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { Link } from "react-router";
import { homeOptions } from "~/lib/layout.shared";
import { SiteHeader } from "~/components/site-header";

export default function NotFound() {
  return (
    <HomeLayout {...homeOptions}>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-sm text-fd-muted-foreground">404</p>
        <h1 className="text-2xl font-semibold">Không tìm thấy trang</h1>
        <p className="max-w-md text-fd-muted-foreground">Trang bạn tìm có thể đã bị xoá hoặc đổi tên.</p>
        <Button asChild>
          <Link prefetch="intent" to="/">
            Về trang chủ trợ giúp
          </Link>
        </Button>
      </main>
    </HomeLayout>
  );
}
