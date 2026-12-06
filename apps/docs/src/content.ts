import { toPages, type MdxModule } from "@defeat/docs-kit/content";

export const pages = toPages(import.meta.glob<MdxModule>("../content/**/*.mdx", { eager: true }));
