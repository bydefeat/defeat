import { SiteHeader as Header } from "@defeat/ui/components/site-header";
import { URLS } from "@defeat/ui/lib/brand";
import { useSearchContext } from "fumadocs-ui/contexts/search";

const NAV = [
  { id: "san-pham", label: "Gói" },
  { id: "bai-viet", label: "Bắt đầu" },
  { id: "help", label: "Trợ giúp", href: URLS.help },
  { id: "main", label: "Trang chủ", href: URLS.main },
  { id: "io", label: "Hạ tầng", href: URLS.io },
];

export function SiteHeader() {
  const { setOpenSearch } = useSearchContext();
  return <Header nav={NAV} label="DEFEAT Docs" onSearch={() => setOpenSearch(true)} />;
}
