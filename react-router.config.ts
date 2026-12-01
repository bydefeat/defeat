import type { Config } from '@react-router/dev/config';
import { readdirSync } from 'node:fs';

const SERVICES = ['custom-software', 'web-development', 'mobile-apps', 'dedicated-team', 'source-code-solutions', 'cloud-devops'];
const PRODUCTS = readdirSync('app/content/products/vi').map((f) => f.replace(/\.mdx$/, ''));

export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    return [...getStaticPaths(), ...SERVICES.map((s) => `/services/${s}`), ...PRODUCTS.map((s) => `/products/${s}`)];
  },
} satisfies Config;
