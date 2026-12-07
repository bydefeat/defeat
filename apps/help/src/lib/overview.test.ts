import { expect, test } from "vite-plus/test";
import { groupFolder } from "./overview";

test("groups pages under separators and skips the index", () => {
  const groups = groupFolder(
    {
      type: "folder",
      name: "Space",
      children: [
        { type: "page", name: "Tổng quan", url: "/space" },
        { type: "separator", name: "Bắt đầu" },
        { type: "page", name: "A", url: "/space/a" },
        { type: "separator", name: "Trống" },
        { type: "separator", name: "Cấu hình" },
        { type: "page", name: "B", url: "/space/b" },
      ],
    },
    (url) => (url === "/space/a" ? "mô tả" : undefined),
    "/space",
  );
  expect(groups).toEqual([
    { title: "Bắt đầu", pages: [{ name: "A", url: "/space/a", description: "mô tả" }] },
    { title: "Cấu hình", pages: [{ name: "B", url: "/space/b", description: undefined }] },
  ]);
});
