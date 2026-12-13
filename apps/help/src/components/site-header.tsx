import { SiteHeader as Header } from "@defeat/ui/components/site-header";
import { URLS } from "@defeat/ui/lib/brand";
import { useSearchContext } from "fumadocs-ui/contexts/search";

const NAV = [
  { id: "san-pham", label: "Sản phẩm" },
  { id: "bai-viet", label: "Bài viết" },
  { id: "main", label: "Trang chủ", href: URLS.main },
  { id: "io", label: "Hạ tầng", href: URLS.io },
];

export function SiteHeader() {
  const { setOpenSearch } = useSearchContext();
  return <Header nav={NAV} label="DEFEAT Trợ giúp" onSearch={() => setOpenSearch(true)} />;
}
