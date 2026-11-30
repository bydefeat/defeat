import type { Config } from '@react-router/dev/config';

// Không có server: mọi route được prerender ra HTML tĩnh trong build/client.
export default { ssr: false, prerender: true } satisfies Config;
