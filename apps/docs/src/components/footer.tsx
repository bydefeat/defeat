import { DocFooter } from "@defeat/ui/components/doc-footer";
import { URLS } from "@defeat/ui/lib/brand";
import { contact, links } from "~/config/site";

const RESOURCES = [
  { text: "Trang chủ DEFEAT", url: links.home },
  { text: "Trung tâm trợ giúp", url: URLS.help },
  { text: "GitHub", url: links.github },
  { text: "Kênh tin tức", url: contact.news },
];

export function Footer({ products = [] }: { products?: { name: string; url: string; count?: number }[] }) {
  return (
    <DocFooter
      description="Tài liệu chính thức của DefeatScript và các gói đi kèm: DefeatDB, DefeatCanvas, DefeatLSP. Hướng dẫn từ cài đặt đến bảo mật, kèm tra cứu đầy đủ từng hàm, event và enum, cập nhật theo từng phiên bản."
      columns={[{ title: "Gói", items: products.map((p) => ({ name: p.name, url: p.url, meta: p.count })) }]}
      resources={RESOURCES}
    />
  );
}
