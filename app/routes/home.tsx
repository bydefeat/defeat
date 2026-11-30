import { BlackHole } from '../components/BlackHole';
import { Header } from '../components/Header';
import { DISCORD, SITE, TEXT, useLang } from '../i18n';

const title = 'DEFEAT — BUILD. IMPROVE. NEVER SURRENDER.';
const description =
  'DEFEAT là cộng đồng Discord của Vani Studio cho những người làm thật: build sản phẩm, cải thiện mỗi ngày và không bao giờ bỏ cuộc.';
const url = `${SITE}/`;

export const meta = () => [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'DEFEAT' },
    { property: 'og:locale', content: 'vi_VN' },
    { property: 'og:url', content: url },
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
        url,
        inLanguage: 'vi',
        publisher: { '@type': 'Organization', name: 'Vani Studio', logo: `${SITE}/icon-512.png` },
      },
    },
];

const FEATURES = [
  { title: 'Build', icon: <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" /> },
  { title: 'Improve', icon: <path d="M22 7 13.5 15.5l-5-5L2 17M16 7h6v6" /> },
  {
    title: 'Never surrender',
    icon: (
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    ),
  },
];

export default function Home() {
  const lang = useLang();
  const t = TEXT[lang];
  return (
    <>
      <Header lang={lang} />
      <main>
        <section className="relative flex min-h-svh flex-col justify-end overflow-hidden">
          <BlackHole />
          {/* Làm tối dần phía trái và đáy để chữ luôn dễ đọc */}
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-(--bg)/90 via-(--bg)/40 to-transparent max-md:to-(--bg)/40" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-(--bg) to-transparent" />

          <div className="relative mx-auto w-full max-w-7xl px-6 pt-40 pb-16">
            <h1 className="max-w-5xl text-[2.6rem] leading-[0.95] font-semibold tracking-[-0.035em] font-stretch-125% sm:text-6xl lg:text-[5.5rem]">
              Build. Improve.
              <br />
              Never surrender.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-(--fg)/60">{t.sub}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={DISCORD}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-(--fg) px-5 py-2.5 text-sm font-semibold text-(--bg) transition hover:opacity-85"
              >
                {t.join}
              </a>
              <a
                href="#features"
                className="rounded-full border border-(--fg)/15 bg-(--bg)/60 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-(--fg)/10"
              >
                {t.more}
              </a>
            </div>

            <ul id="features" className="mt-24 grid scroll-mt-24 gap-4 md:grid-cols-3">
              {FEATURES.map((f, i) => (
                <li key={f.title} className="rounded-3xl border border-(--fg)/10 bg-(--bg)/80 p-6">
                  <h2 className="flex items-center gap-2.5 font-semibold font-stretch-semi-expanded">
                    <svg className="size-[18px] text-[#e72023]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {f.icon}
                    </svg>
                    {f.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-(--fg)/60">{t.features[i]}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
