import { defineConfig } from "vite-plus";

export default defineConfig({
  fmt: {
    printWidth: 140,
    overrides: [{ files: ["apps/io/content/**/*.mdx"], options: { semi: false } }],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "no-unused-vars": ["warn", { ignoreRestSiblings: true, argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
    options: { typeAware: true, typeCheck: true },
  },
});
