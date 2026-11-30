const SITE = 'https://defeat.vn';
const title = 'DEFEAT — BUILD. IMPROVE. NEVER SURRENDER.';
const description =
  'DEFEAT - Built for hustlers, powered by chaos, styled like a boss. Join our Discord community Vani Studio.';

export const meta = () => [
  { title },
  { name: 'description', content: description },
  { tagName: 'link', rel: 'canonical', href: `${SITE}/` },
  { property: 'og:type', content: 'website' },
  { property: 'og:site_name', content: 'DEFEAT' },
  { property: 'og:locale', content: 'vi_VN' },
  { property: 'og:url', content: `${SITE}/` },
  { property: 'og:title', content: title },
  { property: 'og:description', content: description },
  { property: 'og:image', content: `${SITE}/defeat_og.png` },
  { property: 'og:image:width', content: '1200' },
  { property: 'og:image:height', content: '630' },
  { name: 'twitter:card', content: 'summary_large_image' },
  {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'DEFEAT',
      url: `${SITE}/`,
      publisher: { '@type': 'Organization', name: 'Vani Studio', logo: `${SITE}/defeat.png` },
    },
  },
];

export default function Home() {
  return (
    <main className="grid min-h-dvh place-content-center gap-4 p-8 text-center">
      <h1 className="text-5xl font-black tracking-tight">DEFEAT</h1>
      <p className="opacity-70">BUILD. IMPROVE. NEVER SURRENDER.</p>
    </main>
  );
}
