import type { Config } from '@react-router/dev/config';

const SERVICES = ['custom-software', 'web-development', 'mobile-apps', 'dedicated-team', 'source-code-solutions', 'cloud-devops'];

export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    return [...getStaticPaths(), ...SERVICES.map((s) => `/services/${s}`)];
  },
} satisfies Config;
