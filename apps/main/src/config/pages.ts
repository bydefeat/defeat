export const SERVICE_SLUGS = [
  "custom-software",
  "web-development",
  "mobile-apps",
  "dedicated-team",
  "source-code-solutions",
  "cloud-devops",
] as const;
export const PRODUCT_SLUGS = ["defeat-softcard", "defeat-mmostore"] as const;

export const PAGES = [
  "/",
  "/services",
  ...SERVICE_SLUGS.map((s) => `/services/${s}`),
  "/products",
  ...PRODUCT_SLUGS.map((s) => `/products/${s}`),
  "/contact",
];
