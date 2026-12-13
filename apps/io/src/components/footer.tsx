import { DocFooter } from "@defeat/ui/components/doc-footer";
import { contact, urls } from "~/config/site";
import { catalog, latest } from "~/lib/catalog";

const RESOURCES = [
  { text: "Trang chủ DEFEAT", url: urls.main },
  { text: "Trung tâm trợ giúp", url: urls.help },
  { text: "Tài liệu kỹ thuật", url: urls.docs },
  { text: "Kênh tin tức", url: contact.news },
];

export function Footer({ entries }: { entries: Record<string, string> }) {
  return (
    <DocFooter
      shell="mx-auto w-full max-w-350 px-4 md:px-6"
      description="Hạ tầng, kiến trúc và quy trình phía sau các sản phẩm DEFEAT, chia sẻ công khai: từ cấu trúc mã nguồn, cách triển khai đến lịch sử từng phiên bản. Viết cho kỹ sư muốn hiểu cách DEFEAT được xây dựng."
      columns={[
        {
          title: "Hạ tầng",
          items: catalog.map((i) => ({ name: i.title, url: entries[`${i.slug}/${latest(i)?.slug}`] ?? "/", meta: latest(i)?.title })),
        },
      ]}
      resources={RESOURCES}
    />
  );
}
