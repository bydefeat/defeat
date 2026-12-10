import { SiteHeader as Header } from "@defeat/ui/components/site-header";
import { useSearchContext } from "fumadocs-ui/contexts/search";

const NAV = [
  { id: "san-pham", label: "Sản phẩm" },
  { id: "bai-viet", label: "Bài viết" },
];

export function SiteHeader() {
  const { setOpenSearch } = useSearchContext();
  return <Header nav={NAV} label="DEFEAT Trợ giúp" onSearch={() => setOpenSearch(true)} />;
}
