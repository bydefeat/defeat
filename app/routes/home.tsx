import { BlackHole } from '../components/BlackHole';
import { DISCORD, Header } from '../components/Header';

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
  { property: 'og:image', content: `${SITE}/og.png` },
  { property: 'og:image:width', content: '1200' },
  { property: 'og:image:height', content: '630' },
  { name: 'twitter:card', content: 'summary_large_image' },
  {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'DEFEAT',
      url: `${SITE}/`,
      publisher: { '@type': 'Organization', name: 'Vani Studio', logo: `${SITE}/icon-512.png` },
    },
  },
];

const FEATURES = [
  {
    title: 'Build',
    desc: 'Bắt tay làm sản phẩm thật, ship sớm và học từ chính những gì mình làm ra.',
    icon: <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />,
  },
  {
    title: 'Improve',
    desc: 'Review chéo, chia sẻ kinh nghiệm, mỗi ngày tốt hơn hôm qua một chút.',
    icon: <path d="M22 7 13.5 15.5l-5-5L2 17M16 7h6v6" />,
  },
  {
    title: 'Never surrender',
    desc: 'Kẹt bug, kẹt ý tưởng hay hết động lực: luôn có cả cộng đồng cùng gỡ.',
    icon: (
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    ),
  },
];

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="relative flex min-h-svh flex-col justify-end overflow-hidden">
          <BlackHole />
          {/* Làm tối dần phía trái và đáy để chữ luôn dễ đọc */}
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-(--bg)/90 via-(--bg)/40 to-transparent" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-(--bg) to-transparent" />

          <div className="relative mx-auto w-full max-w-7xl px-6 pt-40 pb-16">
            <h1 className="max-w-4xl text-5xl leading-[1.02] font-medium tracking-tight sm:text-7xl lg:text-8xl">
              Build. Improve.
              <br />
              Never surrender.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-(--fg)/60">
              Built for hustlers, powered by chaos, styled like a boss. Tham gia cộng đồng Discord của Vani Studio.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={DISCORD}
                target="_blank"
                rel="noreferrer"
                className="rounded-md bg-(--fg) px-4 py-2.5 text-sm font-medium text-(--bg) hover:opacity-90"
              >
                Tham gia Discord
              </a>
              <a
                href="#features"
                className="rounded-md border border-(--fg)/15 bg-(--bg)/60 px-4 py-2.5 text-sm font-medium hover:bg-(--fg)/10"
              >
                Tìm hiểu thêm
              </a>
            </div>

            <ul id="features" className="mt-24 grid scroll-mt-24 gap-4 md:grid-cols-3">
              {FEATURES.map((f) => (
                <li key={f.title} className="rounded-xl border border-(--fg)/10 bg-(--bg)/80 p-6">
                  <h2 className="flex items-center gap-2.5 font-medium">
                    <svg className="size-[18px] text-[#e72023]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {f.icon}
                    </svg>
                    {f.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-(--fg)/60">{f.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
