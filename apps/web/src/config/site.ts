export const site = {
  name: "DEFEAT",
  url: "https://defeat.vn",
  description: "DEFEAT đồng hành cùng doanh nghiệp từ ý tưởng đến vận hành.",
  locale: "vi",
} as const;

export function pageMeta({ title, description = site.description }: { title?: string; description?: string } = {}) {
  return [
    { title: title ? `${title} | ${site.name}` : site.name },
    { name: "description", content: description },
  ];
}
