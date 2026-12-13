import { DocFooter } from "@defeat/ui/components/doc-footer";
import { URLS } from "@defeat/ui/lib/brand";
import { contact, links } from "~/config/site";

const RESOURCES = [
  { text: "Trang chủ DEFEAT", url: links.home },
  { text: "Tài liệu kỹ thuật", url: URLS.docs },
  { text: "Kênh tin tức", url: contact.news },
];

export function Footer({ products = [] }: { products?: { name: string; url: string; count?: number }[] }) {
  return (
    <DocFooter
      description="Trung tâm trợ giúp chính thức của DEFEAT: hướng dẫn từng bước cài đặt, cấu hình và vận hành sản phẩm, từ máy chủ, thanh toán đến bảo mật và xử lý sự cố. Viết rõ ràng cho người quản trị website, được cập nhật theo từng phiên bản."
      columns={[{ title: "Sản phẩm", items: products.map((p) => ({ name: p.name, url: p.url, meta: p.count })) }]}
      resources={RESOURCES}
    />
  );
}
