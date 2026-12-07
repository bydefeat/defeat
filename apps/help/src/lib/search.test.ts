import { describe, expect, it } from "vite-plus/test";
import { normalize, search, slugify } from "./search";

describe("normalize / slugify", () => {
  it("strips Vietnamese accents", () => {
    expect(normalize("Đổi Thẻ Cào")).toBe("doi the cao");
    expect(slugify("Khắc phục sự cố")).toBe("khac-phuc-su-co");
    expect(slugify("Cloud, DevOps & bảo trì")).toBe("cloud-devops-bao-tri");
  });
});

describe("search", () => {
  const softcard = { title: "DEFEAT Softcard" };
  const chung = { title: "Chung" };
  const list = [
    { title: "Hóa đơn", description: "Nhận hóa đơn sau khi thanh toán", section: "Thanh toán", space: chung },
    { title: "Phương thức thanh toán", section: "Thanh toán", space: chung },
    { title: "Yêu cầu hệ thống", description: "Máy chủ và tên miền", section: "Cài đặt", space: softcard },
    { title: "Ví, ngân hàng và cổng thanh toán", section: "Cấu hình", space: softcard },
  ];
  const titles = (q: string) => search(list, q).map((a) => a.title);

  it("returns nothing for an empty query", () => {
    expect(titles("")).toEqual([]);
    expect(titles("   ")).toEqual([]);
  });

  it("matches without accents, across description, group and space", () => {
    expect(titles("may chu")).toEqual(["Yêu cầu hệ thống"]);
    expect(titles("softcard cai dat")).toEqual(["Yêu cầu hệ thống"]);
    expect(titles("cau hinh")).toEqual(["Ví, ngân hàng và cổng thanh toán"]);
  });

  it("requires every word and ranks title matches first", () => {
    expect(titles("THANH TOÁN")).toEqual(["Phương thức thanh toán", "Ví, ngân hàng và cổng thanh toán", "Hóa đơn"]);
    expect(titles("softcard thanh toan")).toEqual(["Ví, ngân hàng và cổng thanh toán"]);
    expect(titles("khong co")).toEqual([]);
  });
});
