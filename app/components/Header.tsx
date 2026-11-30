import { useEffect, useRef, useState } from 'react';
import { DISCORD, LANGS, PRODUCTS, SERVICES, TEXT, defeatUrl, formatVnd, setLang, type Lang } from '../i18n';
import { PixelBackdrop } from './PixelBackdrop';

const MENU_ID = 'site-menu';
const RED = 'text-[#e72023]';
const ARROW = 'M5 12h14M13 5l7 7-7 7';
const CHECK = 'M20 6L9 17l-5-5';
const CHEVRON = 'M6 9l6 6 6-6';

function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}

function Icon({ d, className = 'size-[18px]' }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

// Ô nổi nhỏ (mục đang hover, ngôn ngữ đang chọn): nền nhạt + viền sáng trên / tối dưới
const PILL = 'rounded-md bg-(--fg)/[0.07] shadow-[inset_0_1px_0_var(--rim),inset_0_-1px_0_var(--edge)]';
const ICON_BTN =
  'grid size-10 cursor-pointer place-items-center rounded-md text-(--fg)/70 transition-colors hover:bg-(--fg)/[0.07] hover:text-(--fg) focus-visible:outline-2 focus-visible:outline-[#e72023]';
const NAV_LINK =
  'relative flex items-center gap-1 rounded-md px-4 py-2 text-sm font-medium text-(--fg)/70 transition-colors outline-none hover:text-(--fg) focus-visible:text-(--fg)';
// Mega menu: hiện khi rê chuột hoặc tab vào mục; đóng trễ 120ms để lia chuột xuống panel không bị tắt
const MEGA =
  'pointer-events-none invisible absolute inset-x-0 top-full origin-top translate-y-2 scale-[0.98] pt-5 opacity-0 transition-[opacity,translate,scale,visibility] delay-120 duration-500 ease-spring group-hover/mega:pointer-events-auto group-hover/mega:visible group-hover/mega:translate-y-0 group-hover/mega:scale-100 group-hover/mega:opacity-100 group-hover/mega:delay-0 group-focus-within/mega:pointer-events-auto group-focus-within/mega:visible group-focus-within/mega:translate-y-0 group-focus-within/mega:scale-100 group-focus-within/mega:opacity-100 group-focus-within/mega:delay-0';
// Panel nền đặc, không blur: nằm đè lên canvas đang chạy nên blur sẽ phải tính lại mỗi frame
const PANEL = 'relative overflow-hidden rounded-lg border border-(--fg)/10 bg-(--bg) p-2 shadow-2xl shadow-black/30';
const MEGA_ITEM = 'group/item flex gap-3 rounded-md p-3 transition-colors hover:bg-(--fg)/[0.06] focus-visible:bg-(--fg)/[0.06] focus-visible:outline-none';
const MEGA_ARROW = 'size-3.5 -translate-x-1 opacity-0 transition duration-300 group-hover/item:translate-x-0 group-hover/item:opacity-100';
const M_ROW = 'flex min-h-13 w-full cursor-pointer items-center justify-between rounded-md px-4 text-lg font-medium font-stretch-semi-expanded transition-colors hover:bg-(--fg)/[0.07] focus-visible:bg-(--fg)/[0.07] focus-visible:outline-none';
const M_SUB = 'flex min-h-11 items-center gap-3 rounded-md px-3 text-[15px] text-(--fg)/75 transition-colors hover:bg-(--fg)/[0.06] hover:text-(--fg)';

export function Header({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const h = t.header;

  // Ở đầu trang: header trong suốt. Cuộn khỏi 24px đầu: nền pixel hiện ra bằng hiệu ứng dither.
  const sentinel = useRef<HTMLDivElement>(null);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting));
    io.observe(sentinel.current!);
    return () => io.disconnect();
  }, []);

  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = () => menuRef.current?.hidePopover();

  // "Giọt kính" trượt theo mục đang được rê chuột hoặc focus (toạ độ tính theo thanh header)
  const [drop, setDrop] = useState({ x: 0, y: 0, w: 0, h: 0, on: false });
  const follow = (e: { currentTarget: HTMLElement }) => {
    const el = e.currentTarget;
    setDrop({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, on: true });
  };
  const hide = () => setDrop((d) => ({ ...d, on: false }));

  const product = PRODUCTS[0];

  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-6" />

      <header className="group/hdr fixed inset-x-0 top-0 z-30 px-3 pt-3">
        {/* Vị trí logo/menu giữ nguyên ở cả 2 trạng thái: chỉ nền thay đổi, không giật layout */}
        <div className="relative isolate mx-auto flex h-14 max-w-6xl items-center gap-1 pr-2 pl-5">
          <PixelBackdrop on={solid} />

          <a href="/" className="mr-4 shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e72023]">
            <img
              src="/defeat-text.png"
              alt="DEFEAT"
              width={1354}
              height={279}
              className="h-5 w-auto"
            />
          </a>

          {/* Desktop: menu ngang + mega menu; không có nút mở menu */}
          <nav aria-label="Main" onPointerLeave={hide} className="hidden items-center lg:flex">
            <span
              aria-hidden="true"
              className={`absolute transition-[left,top,width,height,opacity] duration-500 ease-spring ${PILL}`}
              style={{ left: drop.x, top: drop.y, width: drop.w, height: drop.h, opacity: drop.on ? 1 : 0 }}
            />

            <div className="group/mega flex self-stretch">
              <a href={defeatUrl(lang, '/services')} onPointerEnter={follow} onFocus={follow} className={`${NAV_LINK} self-center`}>
                {t.nav.services}
                <Icon d={CHEVRON} className="size-3.5 transition-transform duration-300 group-hover/mega:rotate-180 group-focus-within/mega:rotate-180" />
              </a>
              <div className={MEGA}>
                <div className={`${PANEL} grid grid-cols-12`}>
                  <div className="col-span-8 p-1">
                    <p className="px-3 pt-2 pb-3 text-[13px] text-(--fg)/55">{h.servicesIntro}</p>
                    <ul className="grid grid-cols-2 gap-1">
                      {SERVICES.map((s) => (
                        <li key={s.slug}>
                          <a href={defeatUrl(lang, `/services/${s.slug}`)} className={MEGA_ITEM}>
                            <span className={`grid size-10 shrink-0 place-items-center rounded-md bg-(--fg)/[0.06] ${RED}`}>
                              <Icon d={s.icon} />
                            </span>
                            <span className="min-w-0">
                              <span className="flex items-center gap-1.5 text-sm font-semibold">
                                {t.services[s.slug].title}
                                <Icon d={ARROW} className={MEGA_ARROW} />
                              </span>
                              <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-(--fg)/55">{t.services[s.slug].summary}</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="col-span-4 flex flex-col justify-between gap-6 rounded-md bg-(--fg)/[0.04] p-6">
                    <div>
                      <p className="text-xs font-semibold text-(--fg)/45">DEFEAT</p>
                      <p className="mt-3 text-xl leading-snug font-semibold font-stretch-semi-expanded">{h.promoTitle}</p>
                      <p className="mt-2 text-sm text-(--fg)/60">{h.promoDesc}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <a href={defeatUrl(lang, '/contact')} className="flex h-10 items-center justify-center gap-2 rounded-md bg-(--fg) text-sm font-semibold text-(--bg) transition hover:opacity-85">
                        {h.quote} <Icon d={ARROW} className="size-4" />
                      </a>
                      <a href={defeatUrl(lang, '/services')} className="flex h-10 items-center justify-center rounded-md border border-(--fg)/15 text-sm font-semibold transition-colors hover:bg-(--fg)/[0.07]">
                        {h.allServices}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="group/mega flex self-stretch">
              <a href={defeatUrl(lang, '/products')} onPointerEnter={follow} onFocus={follow} className={`${NAV_LINK} self-center`}>
                {t.nav.products}
                <Icon d={CHEVRON} className="size-3.5 transition-transform duration-300 group-hover/mega:rotate-180 group-focus-within/mega:rotate-180" />
              </a>
              <div className={MEGA}>
                <div className={`${PANEL} grid grid-cols-12`}>
                  <div className="col-span-7 flex flex-col p-1">
                    <p className="px-3 pt-2 pb-3 text-[13px] text-(--fg)/55">{h.productsIntro}</p>
                    <a href={defeatUrl(lang, `/products/${product.slug}`)} className={`${MEGA_ITEM} items-start`}>
                      <img src={product.icon} alt="" width={56} height={56} className="size-14 shrink-0 rounded-lg object-cover transition-transform duration-300 group-hover/item:scale-105" />
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="flex items-center gap-1.5 text-sm font-semibold">
                            {product.title}
                            <Icon d={ARROW} className={MEGA_ARROW} />
                          </span>
                          <span className="rounded-md border border-(--fg)/12 px-2 py-0.5 text-[11px] text-(--fg)/60">{t.products[product.slug].category}</span>
                        </span>
                        <span className="mt-1 line-clamp-2 text-[13px] leading-snug text-(--fg)/55">{t.products[product.slug].summary}</span>
                        <span className="mt-1.5 block text-[13px] font-medium">
                          {h.priceFrom} <span className={RED}>{formatVnd(product.priceVnd, lang)}</span>
                        </span>
                      </span>
                    </a>
                    <ul className="mx-2 mt-auto grid grid-cols-3 gap-2 pt-4">
                      {h.perks.map((p) => (
                        <li key={p} className="flex items-center gap-2 rounded-md border border-(--fg)/10 px-3 py-2.5 text-[12px] leading-tight">
                          <Icon d={CHECK} className={`size-4 shrink-0 ${RED}`} />
                          {p}
                        </li>
                      ))}
                    </ul>
                    <a href={defeatUrl(lang, '/products')} className="mx-2 flex items-center justify-between rounded-lg px-1 pt-3 pb-1 text-sm text-(--fg)/55 transition-colors hover:text-(--fg)">
                      {h.allProducts} <Icon d={ARROW} className="size-4" />
                    </a>
                  </div>
                  <a href={defeatUrl(lang, `/products/${product.slug}`)} tabIndex={-1} aria-hidden="true" className="group/pv col-span-5 rounded-md bg-(--fg)/[0.04] p-4">
                    <img src={product.cover} alt="" width={480} height={270} loading="lazy" decoding="async" className="aspect-video w-full rounded-md object-cover" />
                    <span className="mt-4 block px-1 font-semibold">{product.title}</span>
                    <span className="mt-2 flex flex-wrap gap-1.5 px-1">
                      {product.techStack.map((s) => (
                        <span key={s} className="rounded-md border border-(--fg)/10 px-2 py-0.5 text-[11px] text-(--fg)/55">
                          {s}
                        </span>
                      ))}
                    </span>
                    <span className={`mt-3 inline-flex items-center gap-1.5 px-1 text-sm font-semibold ${RED}`}>
                      {h.viewDetail}
                      <Icon d={ARROW} className="size-4 transition-transform group-hover/pv:translate-x-0.5" />
                    </span>
                  </a>
                </div>
              </div>
            </div>

            <a href="#features" onPointerEnter={follow} onFocus={follow} onBlur={hide} className={NAV_LINK}>
              {t.nav.features}
            </a>
            <a href={DISCORD} target="_blank" rel="noreferrer" onPointerEnter={follow} onFocus={follow} onBlur={hide} className={NAV_LINK}>
              {t.nav.community}
            </a>
          </nav>

          {/* Đổi ngôn ngữ tại chỗ, URL giữ nguyên */}
          <div role="group" aria-label={t.language} className="ml-auto flex rounded-md bg-(--fg)/[0.05] p-0.5 text-xs font-semibold">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                lang={l.code}
                title={l.name}
                aria-label={l.name}
                aria-pressed={l.code === lang}
                onClick={() => setLang(l.code)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-md py-1.5 pr-2.5 pl-1.5 uppercase transition focus-visible:outline-2 focus-visible:outline-[#e72023] ${
                  l.code === lang ? `text-(--fg) ${PILL}` : 'text-(--fg)/50 opacity-70 hover:text-(--fg) hover:opacity-100'
                }`}
              >
                <img src={l.flag} alt="" width={16} height={16} className="size-4 rounded-full object-cover shadow-[0_0_0_1px_var(--edge)]" />
                {l.code}
              </button>
            ))}
          </div>

          <button type="button" onClick={toggleTheme} aria-label={t.theme} className={ICON_BTN}>
            {/* Hai icon chồng nhau, CSS xoay đổi theo class .dark → HTML prerender luôn khớp lúc hydrate */}
            <svg className="col-start-1 row-start-1 size-[18px] transition duration-500 dark:scale-50 dark:-rotate-90 dark:opacity-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
            </svg>
            <svg className="col-start-1 row-start-1 size-[18px] scale-50 rotate-90 opacity-0 transition duration-500 dark:scale-100 dark:rotate-0 dark:opacity-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          </button>

          {/* Mobile/tablet: nút mở menu. Popover gốc của trình duyệt: tự đóng khi bấm ra ngoài / Esc. */}
          <button type="button" popoverTarget={MENU_ID} aria-label={t.menu} className={`${ICON_BTN} lg:hidden`}>
            <span className="col-start-1 row-start-1 h-[1.5px] w-[18px] -translate-y-[3.5px] rounded-full bg-current transition duration-300 group-has-[:popover-open]/hdr:translate-y-0 group-has-[:popover-open]/hdr:rotate-45" />
            <span className="col-start-1 row-start-1 h-[1.5px] w-[18px] translate-y-[3.5px] rounded-full bg-current transition duration-300 group-has-[:popover-open]/hdr:translate-y-0 group-has-[:popover-open]/hdr:-rotate-45" />
          </button>
        </div>

        <div
          ref={menuRef}
          id={MENU_ID}
          popover="auto"
          className="fixed inset-auto top-[5.5rem] right-3 left-3 m-0 w-auto max-h-[calc(100dvh-6.5rem)] origin-top-right scale-95 overflow-y-auto overscroll-contain rounded-lg border border-(--fg)/10 bg-(--bg) p-2 text-(--fg) shadow-2xl shadow-black/30 opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-500 ease-spring open:scale-100 open:opacity-100 sm:left-auto sm:w-[26rem] lg:hidden starting:open:scale-95 starting:open:opacity-0"
        >
          <nav aria-label={t.menu} className="flex flex-col">
            <details className="group/d">
              <summary className={`${M_ROW} list-none [&::-webkit-details-marker]:hidden`}>
                {t.nav.services}
                <Icon d={CHEVRON} className="size-5 text-(--fg)/50 transition-transform duration-300 group-open/d:rotate-180" />
              </summary>
              <ul className="grid gap-0.5 px-1 pb-2">
                {SERVICES.map((s) => (
                  <li key={s.slug}>
                    <a href={defeatUrl(lang, `/services/${s.slug}`)} onClick={closeMenu} className={M_SUB}>
                      <Icon d={s.icon} className={`size-4 shrink-0 ${RED}`} />
                      {t.services[s.slug].title}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={defeatUrl(lang, '/services')} onClick={closeMenu} className={`${M_SUB} font-medium text-(--fg)`}>
                    {h.allServices} <Icon d={ARROW} className="size-4" />
                  </a>
                </li>
              </ul>
            </details>

            <details className="group/d">
              <summary className={`${M_ROW} list-none [&::-webkit-details-marker]:hidden`}>
                {t.nav.products}
                <Icon d={CHEVRON} className="size-5 text-(--fg)/50 transition-transform duration-300 group-open/d:rotate-180" />
              </summary>
              <ul className="grid gap-0.5 px-1 pb-2">
                <li>
                  <a href={defeatUrl(lang, `/products/${product.slug}`)} onClick={closeMenu} className={`${M_SUB} py-2`}>
                    <img src={product.icon} alt="" width={40} height={40} className="size-10 shrink-0 rounded-md" />
                    <span>
                      <span className="block text-(--fg)">{product.title}</span>
                      <span className="block text-[13px] text-(--fg)/55">
                        {h.priceFrom} {formatVnd(product.priceVnd, lang)}
                      </span>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={defeatUrl(lang, '/products')} onClick={closeMenu} className={`${M_SUB} font-medium text-(--fg)`}>
                    {h.allProducts} <Icon d={ARROW} className="size-4" />
                  </a>
                </li>
              </ul>
            </details>

            <a href="#features" onClick={closeMenu} className={M_ROW}>
              {t.nav.features}
            </a>
            <a href={DISCORD} target="_blank" rel="noreferrer" onClick={closeMenu} className={M_ROW}>
              {t.nav.community}
            </a>
            <a href={defeatUrl(lang, '/contact')} onClick={closeMenu} className="m-2 flex h-12 items-center justify-center gap-2 rounded-md bg-(--fg) font-semibold text-(--bg) transition hover:opacity-85">
              {h.quote} <Icon d={ARROW} className="size-4" />
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
