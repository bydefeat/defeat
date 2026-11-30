import { Fragment } from 'react';
import { ArrowRightIcon, CheckCircleIcon } from '@phosphor-icons/react';
import { BlackHole } from '../components/BlackHole';
import { Header } from '../components/Header';
import { HeroStats } from '../components/HeroStats';
import { Scramble } from '../components/Scramble';
import { PRODUCTS, SERVICES, SITE, TEXT, defeatUrl, formatVnd, useLang } from '../i18n';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e72023]';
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

          {/* Nội dung hero theo defeat.vn. Một chuỗi xuất hiện duy nhất lúc tải trang:
              badge → tiêu đề trồi lên từng chữ → dòng nhấn giải mã kiểu pixel → mô tả → nút → cam kết → số liệu */}
          <div key={lang} className="relative mx-auto w-full max-w-7xl px-6 pt-36 pb-12">
            {/* Badge: trạng thái nhận dự án (bấm để liên hệ) + 3 lĩnh vực; mobile chỉ giữ trạng thái */}
            <a
              href={defeatUrl(lang, '/contact')}
              className={`group inline-flex animate-fade-up items-center gap-3 rounded-full bg-(--bg)/70 p-1 pr-1 text-[13px] shadow-[inset_0_0_0_1px_var(--edge)] transition-shadow hover:shadow-[inset_0_0_0_1px_rgb(231_32_35/0.5)] motion-reduce:animate-none sm:pr-4 ${FOCUS}`}
              style={{ animationDelay: '60ms' }}
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-[#e72023]/12 py-1.5 pr-3 pl-2.5 font-semibold text-(--fg)">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#e72023] opacity-70 motion-reduce:animate-none" />
                  <span className="relative size-2 rounded-full bg-[#e72023]" />
                </span>
                {t.hero.status}
                <ArrowRightIcon weight="bold" aria-hidden className="-ml-0.5 size-3.5 transition-transform group-hover:translate-x-0.5 sm:hidden" />
              </span>
              <span className="hidden items-center gap-2.5 font-medium text-(--fg)/60 sm:flex">
                {t.hero.tags.map((tag, i) => (
                  <span key={tag} className="flex items-center gap-2.5">
                    {i > 0 && <span aria-hidden="true" className="size-1 rotate-45 bg-[#e72023]/70" />}
                    {tag}
                  </span>
                ))}
                <ArrowRightIcon weight="bold" aria-hidden className="size-3.5 text-(--fg)/40 transition group-hover:translate-x-0.5 group-hover:text-[#e72023]" />
              </span>
            </a>

            <h1 className="mt-7 max-w-6xl text-[2.6rem] text-balance leading-[0.98] font-semibold tracking-[-0.035em] font-stretch-125% sm:text-6xl lg:text-[5rem]">
              <span className="sr-only">{t.hero.title}</span>
              {/* Từng chữ trồi lên qua mặt nạ; chừa đệm trên để không cắt dấu tiếng Việt */}
              <span aria-hidden="true">
                {t.hero.title.split(' ').map((word, i) => (
                  <Fragment key={i}>
                    <span className="-mt-[0.22em] inline-block overflow-hidden pt-[0.22em] pb-[0.06em] align-bottom">
                      <span className="inline-block animate-rise motion-reduce:animate-none" style={{ animationDelay: `${180 + i * 70}ms` }}>
                        {word}
                      </span>
                    </span>{' '}
                  </Fragment>
                ))}
              </span>
              <span className="block animate-fade-up text-(--fg)/45 motion-reduce:animate-none" style={{ animationDelay: '480ms' }}>
                <Scramble text={t.hero.highlight} delay={480} duration={1100} />
              </span>
            </h1>

            <p className="mt-6 max-w-xl animate-fade-up text-lg leading-relaxed text-(--fg)/65 motion-reduce:animate-none" style={{ animationDelay: '640ms' }}>
              {t.hero.desc}
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href={defeatUrl(lang, '/contact')}
                className={`group relative inline-flex animate-fade-up items-center gap-2 overflow-hidden rounded-full bg-[#e72023] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgb(231_32_35/0.8)] transition hover:brightness-110 motion-reduce:animate-none ${FOCUS}`}
                style={{ animationDelay: '740ms' }}
              >
                {/* Vệt sáng lướt qua khi rê chuột */}
                <span aria-hidden="true" className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-white/25 transition-transform duration-700 ease-out group-hover:translate-x-[320%]" />
                <span className="relative">{t.hero.primary}</span>
                <ArrowRightIcon weight="bold" aria-hidden className="relative size-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href={defeatUrl(lang, '/products')}
                className={`animate-fade-up rounded-full bg-(--bg)/60 px-6 py-3 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--edge)] transition-colors hover:bg-(--fg)/10 motion-reduce:animate-none ${FOCUS}`}
                style={{ animationDelay: '800ms' }}
              >
                {t.hero.secondary}
              </a>
            </div>

            <ul className="mt-8 flex flex-col gap-2 text-sm text-(--fg)/65 sm:flex-row sm:gap-6">
              {t.hero.bullets.map((b, i) => (
                <li key={b} className="flex animate-fade-up items-center gap-2 motion-reduce:animate-none" style={{ animationDelay: `${880 + i * 60}ms` }}>
                  <CheckCircleIcon weight="duotone" aria-hidden className="size-4 text-[#e72023]" />
                  {b}
                </li>
              ))}
            </ul>

            <HeroStats stats={t.stats} />
          </div>
        </section>

        {/* Nội dung tạm cho trang đủ dài để cuộn; dùng lại dữ liệu dịch vụ/sản phẩm trong locales */}
        <section id="services" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24">
          <h2 className="text-4xl font-semibold tracking-tight font-stretch-125% sm:text-5xl">{t.nav.services}</h2>
          <p className="mt-4 max-w-xl text-lg text-(--fg)/60">{t.header.servicesIntro}</p>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <a href={defeatUrl(lang, `/services/${s.slug}`)} className="block h-full rounded-3xl border border-(--fg)/10 p-6 transition-colors hover:bg-(--fg)/[0.04]">
                  <s.icon weight="duotone" aria-hidden className="size-7 text-[#e72023]" />
                  <h3 className="mt-5 text-lg font-semibold">{t.services[s.slug].title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-(--fg)/60">{t.services[s.slug].summary}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="products" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24">
          <h2 className="text-4xl font-semibold tracking-tight font-stretch-125% sm:text-5xl">{t.nav.products}</h2>
          <p className="mt-4 max-w-xl text-lg text-(--fg)/60">{t.header.productsIntro}</p>
          {PRODUCTS.map((p) => (
            <a
              key={p.slug}
              href={defeatUrl(lang, `/products/${p.slug}`)}
              className="mt-12 grid items-center gap-8 rounded-3xl border border-(--fg)/10 p-6 transition-colors hover:bg-(--fg)/[0.04] md:grid-cols-2 md:p-8"
            >
              <img src={p.cover} alt="" width={960} height={540} loading="lazy" decoding="async" className="aspect-video w-full rounded-2xl object-cover" />
              <div>
                <h3 className="text-2xl font-semibold">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-(--fg)/60">{t.products[p.slug].summary}</p>
                <p className="mt-4 font-medium">
                  {t.header.priceFrom} <span className="text-[#e72023]">{formatVnd(p.priceVnd, lang)}</span>
                </p>
                <ul className="mt-6 grid gap-2">
                  {t.header.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2 text-sm text-(--fg)/70">
                      <CheckCircleIcon weight="duotone" aria-hidden className="size-4 text-[#e72023]" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            </a>
          ))}
        </section>
      </main>

      <footer className="border-t border-(--fg)/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-10 text-sm text-(--fg)/50">
          <img src="/defeat-text.png" alt="DEFEAT" width={1354} height={279} className="h-4 w-auto" />
          <span>© {new Date().getFullYear()} DEFEAT · Vani Studio</span>
        </div>
      </footer>
    </>
  );
}
