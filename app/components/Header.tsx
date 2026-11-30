import { ArrowRightIcon, CaretDownIcon, CheckCircleIcon, MoonIcon, SunIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { LANGS, PRODUCTS, SERVICES, TEXT, defeatUrl, formatVnd, setLang, type Lang } from '../i18n';
import { GhostFibers } from './GhostFibers';

const RED = 'text-[#e72023]';
const MENUS = ['services', 'products'] as const;
type Menu = (typeof MENUS)[number];

// Đổi sáng/tối bằng View Transitions: trình duyệt chụp trang cũ & mới, giao diện mới lộ ra
// qua một vòng tròn lan từ chỗ bấm (GPU làm, ~0,55s). Không hỗ trợ / giảm chuyển động → đổi ngay.
function toggleTheme(e: React.MouseEvent<HTMLButtonElement>) {
  const apply = () => {
    const dark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();

  // Bấm bằng bàn phím thì clientX/Y = 0 → lấy tâm nút
  const b = e.currentTarget.getBoundingClientRect();
  const x = e.clientX || b.left + b.width / 2;
  const y = e.clientY || b.top + b.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); // đủ phủ góc xa nhất

  document.startViewTransition(apply).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 550, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  });
}

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e72023]';
const SURFACE = 'bg-(--island) shadow-[0_0_0_1px_var(--edge),0_16px_40px_-16px_rgb(0_0_0/0.55)]';
// Các nhóm trong header chỉ trượt (translate), không có nền riêng: nền là một "vỏ" duy nhất bên dưới.
const ISLAND = 'relative flex h-12 items-center transition-[translate] duration-700 ease-spring motion-reduce:transition-none';
const ICON_BTN = `grid size-9 cursor-pointer place-items-center rounded-full text-(--fg)/70 transition-colors hover:bg-(--fg)/[0.08] hover:text-(--fg) ${FOCUS}`;
const NAV_LINK = `relative flex h-9 items-center gap-1 rounded-full px-4 text-sm font-medium text-(--fg)/70 transition-colors hover:text-(--fg) ${FOCUS}`;
const PANEL_ITEM = 'group/item flex items-start gap-3 rounded-2xl p-2.5 transition-colors duration-200 hover:bg-(--fg)/[0.05] focus-visible:bg-(--fg)/[0.05] focus-visible:outline-none';
const ICON_TILE = `grid size-9 shrink-0 place-items-center rounded-xl bg-(--fg)/[0.06] ${RED} transition-colors duration-200 group-hover/item:bg-[#e72023] group-hover/item:text-white`;
const BTN_RED = `flex h-10 items-center justify-center gap-2 rounded-full bg-[#e72023] px-5 text-sm font-semibold text-white transition hover:brightness-110 ${FOCUS}`;
const BTN_GHOST = `flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--edge)] transition-colors hover:bg-(--fg)/[0.05] ${FOCUS}`;

export function Header({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const h = t.header;
  const product = PRODUCTS[0];

  /* ---------- Cuộn: đầu trang các nhóm tách rời, cuộn xuống thì nhập thành một thanh ---------- */
  const sentinel = useRef<HTMLDivElement>(null);
  const [merged, setMerged] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setMerged(!e.isIntersecting));
    io.observe(sentinel.current!);
    return () => io.disconnect();
  }, []);

  // Đo vị trí bằng offsetLeft/offsetWidth (không bị translate ảnh hưởng) để tính:
  // - mỗi nhóm cần trượt bao nhiêu để nằm sát nhau ở giữa,
  // - vỏ nền: lúc tách = đúng đảo menu ở giữa, lúc nhập = nới ra ôm cả 3 nhóm.
  const rowRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState({ row: 0, x0: 0, total: 0, midLeft: 0, midW: 0, l: 0, m: 0, r: 0 });
  useEffect(() => {
    const row = rowRef.current!;
    const l = leftRef.current!;
    const m = midRef.current!;
    const r = rightRef.current!;
    const measure = () => {
      const total = l.offsetWidth + m.offsetWidth + r.offsetWidth; // menu giữa ẩn trên mobile thì rộng 0
      const x0 = (row.clientWidth - total) / 2;
      setGeo({
        row: row.clientWidth,
        x0,
        total,
        midLeft: m.offsetWidth ? m.offsetLeft : row.clientWidth / 2, // mobile: vỏ mọc ra từ giữa
        midW: m.offsetWidth,
        l: x0 - l.offsetLeft,
        m: x0 + l.offsetWidth - m.offsetLeft,
        r: x0 + l.offsetWidth + m.offsetWidth - r.offsetLeft,
      });
    };
    const ro = new ResizeObserver(measure);
    [row, l, m, r].forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, []);

  /* ---------- Menu mobile: vỏ nền nở xuống thành thẻ menu ---------- */
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const [mobileH, setMobileH] = useState(0);
  useEffect(() => {
    const el = mobileRef.current!;
    const ro = new ResizeObserver(() => setMobileH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    // Khoá cuộn trang khi menu mobile đang mở
    document.documentElement.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [mobileOpen]);
  const closeMobile = () => setMobileOpen(false);

  /* ---------- Dropdown desktop: một khung duy nhất, đổi cỡ + trượt nội dung giữa Dịch vụ / Sản phẩm ---------- */
  const [menu, setMenu] = useState<Menu | null>(null);
  const [shown, setShown] = useState<Menu>('services'); // giữ nội dung lúc khung đang mờ dần khi đóng
  const [caret, setCaret] = useState(0);
  const closeTimer = useRef(0);
  const sectionRefs = useRef<Record<Menu, HTMLDivElement | null>>({ services: null, products: null });
  const [sizes, setSizes] = useState<Record<Menu, { w: number; h: number }>>({ services: { w: 0, h: 0 }, products: { w: 0, h: 0 } });
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const size = (k: Menu) => ({ w: sectionRefs.current[k]?.offsetWidth ?? 0, h: sectionRefs.current[k]?.offsetHeight ?? 0 });
      setSizes({ services: size('services'), products: size('products') });
    });
    MENUS.forEach((k) => sectionRefs.current[k] && ro.observe(sectionRefs.current[k]!));
    return () => ro.disconnect();
  }, []);
  const openMenu = (k: Menu, el: HTMLElement) => {
    clearTimeout(closeTimer.current);
    setMenu(k);
    setShown(k);
    setCaret(el.offsetLeft + el.offsetWidth / 2);
  };
  const closeMenuSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMenu(null), 140);
  };

  // Viên sáng trượt theo mục menu đang được rê chuột / focus
  const [pill, setPill] = useState({ x: 0, w: 0, on: false });
  const follow = (e: { currentTarget: HTMLElement }) => setPill({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth, on: true });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenu(null);
      if (mobileOpen) {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  /* ---------- Hình dạng vỏ nền ---------- */
  const together = merged && !mobileOpen;
  const shell = mobileOpen
    ? { left: 0, width: geo.row, height: 48 + mobileH }
    : together
      ? { left: geo.x0, width: geo.total, height: 48 }
      : { left: geo.midLeft, width: geo.midW, height: 48 };
  const shellVisible = mobileOpen || together || geo.midW > 0;
  const move = (dx: number) => ({ translate: together ? `${dx}px 0` : '0 0' });

  const size = sizes[shown];
  const panelLeft = geo.midW / 2 - size.w / 2; // khung canh giữa dưới đảo menu
  const shownIdx = MENUS.indexOf(shown);
  const section = (k: Menu) => {
    const i = MENUS.indexOf(k);
    return `absolute top-0 left-0 transition-[opacity,translate,visibility] duration-300 ease-out ${
      i === shownIdx ? 'opacity-100' : `pointer-events-none invisible opacity-0 ${i < shownIdx ? '-translate-x-10' : 'translate-x-10'}`
    }`;
  };
  // Mục trong menu mobile hiện lần lượt
  const stagger = (i: number) => ({
    className: `transition duration-500 ease-spring ${mobileOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`,
    style: { transitionDelay: mobileOpen ? `${80 + i * 35}ms` : '0ms' },
  });

  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-6" />

      <header className="fixed inset-x-0 top-0 z-30 px-3 pt-3 sm:px-4 sm:pt-4">
        {/* Phủ tối trang khi dropdown / menu mobile đang mở; bấm vào để đóng menu mobile */}
        <div
          aria-hidden="true"
          onClick={closeMobile}
          className={`fixed inset-0 -z-10 bg-black/50 transition-opacity duration-300 ${menu || mobileOpen ? 'opacity-100' : 'opacity-0'} ${mobileOpen ? '' : 'pointer-events-none'}`}
        />

        <div ref={rowRef} className="relative mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-start">
          {/* Vỏ nền duy nhất: lúc tách chỉ ôm đảo menu, lúc nhập nới ra ôm cả thanh, trên mobile nở thành thẻ menu */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 rounded-[24px] ${SURFACE} [transition:left_650ms_var(--ease-spring),width_650ms_var(--ease-spring),height_550ms_var(--ease-spring),opacity_250ms] motion-reduce:transition-none`}
            style={{ ...shell, opacity: shellVisible ? 1 : 0 }}
          />

          {/* Nhóm trái: logo */}
          <div ref={leftRef} style={move(geo.l)} className={`${ISLAND} justify-self-start px-4 sm:px-5`}>
            <a href="/" onClick={closeMobile} className={`rounded-sm ${FOCUS}`}>
              <img src="/defeat-text.png" alt="DEFEAT" width={1354} height={279} className="h-[18px] w-auto" />
            </a>
          </div>

          {/* Nhóm giữa: menu desktop + dropdown */}
          <nav
            ref={midRef}
            aria-label="Main"
            style={move(geo.m)}
            onPointerLeave={() => {
              setPill((p) => ({ ...p, on: false }));
              closeMenuSoon();
            }}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setMenu(null)}
            className={`${ISLAND} hidden px-1.5 lg:flex`}
          >
            <span
              aria-hidden="true"
              className="absolute top-1.5 h-9 rounded-full bg-(--fg)/[0.08] transition-[left,width,opacity] duration-400 ease-spring"
              style={{ left: pill.x, width: pill.w, opacity: pill.on ? 1 : 0 }}
            />

            {MENUS.map((k) => (
              <a
                key={k}
                href={defeatUrl(lang, `/${k}`)}
                aria-expanded={menu === k}
                aria-controls="mega-panel"
                onPointerEnter={(e) => {
                  follow(e);
                  openMenu(k, e.currentTarget);
                }}
                onFocus={(e) => {
                  follow(e);
                  openMenu(k, e.currentTarget);
                }}
                className={`${NAV_LINK} ${menu === k ? 'text-(--fg)' : ''}`}
              >
                {t.nav[k]}
                <CaretDownIcon weight="bold" aria-hidden className={`size-3.5 transition-transform duration-300 ${menu === k ? 'rotate-180' : ''}`} />
              </a>
            ))}
            {[
              { href: defeatUrl(lang, '/contact-info'), label: t.nav.contact },
              { href: defeatUrl(lang, '/payment'), label: t.nav.payment },
            ].map((l) => (
              <a
                key={l.href}
                href={l.href}
                onPointerEnter={(e) => {
                  follow(e);
                  setMenu(null);
                }}
                onFocus={(e) => {
                  follow(e);
                  setMenu(null);
                }}
                className={NAV_LINK}
              >
                {l.label}
              </a>
            ))}

            {/* Khung dropdown: canh giữa dưới menu, đổi cỡ theo nội dung, mũi nhọn chỉ vào mục đang mở */}
            <div
              id="mega-panel"
              onPointerEnter={() => clearTimeout(closeTimer.current)}
              className={`absolute top-full left-1/2 -translate-x-1/2 pt-3 transition-[opacity,translate,scale,visibility] duration-250 ease-out ${
                menu ? 'visible translate-y-0 scale-100 opacity-100' : 'pointer-events-none invisible -translate-y-1.5 scale-[0.98] opacity-0'
              }`}
            >
              <div
                className={`relative rounded-[28px] ${SURFACE} [transition:width_450ms_var(--ease-spring),height_450ms_var(--ease-spring)]`}
                style={{ width: size.w, height: size.h }}
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-[5px] size-2.5 rotate-45 rounded-tl-[3px] bg-(--island) shadow-[-1px_-1px_0_var(--edge)] transition-[left] duration-450 ease-spring"
                  style={{ left: caret - panelLeft - 5 }}
                />
                <div className="relative size-full overflow-hidden rounded-[28px]">
                  {/* Dịch vụ */}
                  <div ref={(el) => void (sectionRefs.current.services = el)} className={`${section('services')} grid w-[48rem] grid-cols-[1fr_16rem] gap-2 p-2`}>
                    <div className="p-2">
                      <p className="px-2.5 pb-2 text-[13px] text-(--fg)/50">{h.servicesIntro}</p>
                      <ul className="grid grid-cols-2 gap-0.5">
                        {SERVICES.map((s) => (
                          <li key={s.slug}>
                            <a href={defeatUrl(lang, `/services/${s.slug}`)} className={PANEL_ITEM}>
                              <span className={ICON_TILE}>
                                <s.icon weight="duotone" aria-hidden className="size-[17px]" />
                              </span>
                              <span className="min-w-0">
                                <span className="flex items-center gap-1 text-sm font-semibold">
                                  {t.services[s.slug].title}
                                  <ArrowRightIcon weight="bold" aria-hidden className="size-3.5 -translate-x-1 opacity-0 transition duration-300 group-hover/item:translate-x-0 group-hover/item:opacity-100" />
                                </span>
                                <span className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-(--fg)/55">{t.services[s.slug].summary}</span>
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-[22px] bg-(--fg)/[0.04] p-5">
                      <GhostFibers active={menu === 'services'} />
                      {/* Làm nhạt sợi ở vùng chữ phía trên và nút phía dưới để luôn dễ đọc */}
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-b from-(--island) from-25% via-transparent to-(--island)/80" />
                      <div className="relative">
                        <p className="text-lg leading-snug font-semibold font-stretch-semi-expanded">{h.promoTitle}</p>
                        <p className="mt-2 text-[13px] leading-relaxed text-(--fg)/60">{h.promoDesc}</p>
                      </div>
                      <div className="relative flex flex-col gap-2">
                        <a href={defeatUrl(lang, '/contact')} className={BTN_RED}>
                          {h.quote} <ArrowRightIcon weight="bold" aria-hidden className="size-4" />
                        </a>
                        <a href={defeatUrl(lang, '/services')} className={BTN_GHOST}>
                          {h.allServices}
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Sản phẩm */}
                  <div ref={(el) => void (sectionRefs.current.products = el)} className={`${section('products')} grid w-[44rem] grid-cols-[19rem_1fr] gap-2 p-2`}>
                    <a href={defeatUrl(lang, `/products/${product.slug}`)} tabIndex={-1} aria-hidden="true" className="group/pv relative overflow-hidden rounded-[22px]">
                      <img src={product.cover} alt="" width={608} height={456} loading="lazy" decoding="async" className="size-full min-h-64 object-cover object-left transition-transform duration-700 ease-out group-hover/pv:scale-105" />
                      <span className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-linear-to-t from-black/85 via-black/50 to-transparent p-4 pt-12 text-white">
                        <img src={product.icon} alt="" width={40} height={40} className="size-10 rounded-xl" />
                        <span className="min-w-0">
                          <span className="block font-semibold">{product.title}</span>
                          <span className="block text-xs text-white/70">{t.products[product.slug].category}</span>
                        </span>
                      </span>
                    </a>
                    <div className="flex flex-col p-3">
                      <p className="text-[13px] text-(--fg)/50">{h.productsIntro}</p>
                      <p className="mt-3 text-lg font-semibold font-stretch-semi-expanded">{product.title}</p>
                      <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-(--fg)/60">{t.products[product.slug].summary}</p>
                      <p className="mt-3 text-sm">
                        {h.priceFrom} <span className={`text-base font-semibold ${RED}`}>{formatVnd(product.priceVnd, lang)}</span>
                      </p>
                      <ul className="mt-3 grid gap-1.5">
                        {h.perks.map((p) => (
                          <li key={p} className="flex items-center gap-2 text-[13px] text-(--fg)/70">
                            <CheckCircleIcon weight="duotone" aria-hidden className={`size-4 shrink-0 ${RED}`} />
                            {p}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto flex gap-2 pt-5">
                        <a href={defeatUrl(lang, `/products/${product.slug}`)} className={BTN_RED}>
                          {h.viewDetail} <ArrowRightIcon weight="bold" aria-hidden className="size-4" />
                        </a>
                        <a href={defeatUrl(lang, '/products')} className={BTN_GHOST}>
                          {h.allProducts}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </nav>

          {/* Nhóm phải: ngôn ngữ, sáng/tối, nút menu (mobile) */}
          <div ref={rightRef} style={move(geo.r)} className={`${ISLAND} col-start-3 justify-self-end gap-0.5 px-1.5`}>
            {/* Đổi ngôn ngữ tại chỗ, URL giữ nguyên */}
            <div role="group" aria-label={t.language} className="flex items-center gap-0.5 text-xs font-semibold">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  lang={l.code}
                  title={l.name}
                  aria-label={l.name}
                  aria-pressed={l.code === lang}
                  onClick={() => setLang(l.code)}
                  className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-2.5 uppercase transition-colors ${FOCUS} ${
                    l.code === lang ? 'bg-(--fg)/[0.08] text-(--fg)' : 'text-(--fg)/45 hover:text-(--fg)'
                  }`}
                >
                  <img src={l.flag} alt="" width={16} height={16} className="size-4 rounded-full object-cover shadow-[0_0_0_1px_var(--edge)]" />
                  {l.code}
                </button>
              ))}
            </div>

            <button type="button" onClick={toggleTheme} aria-label={t.theme} className={ICON_BTN}>
              {/* Hai icon chồng nhau, CSS xoay đổi theo class .dark → HTML prerender luôn khớp lúc hydrate */}
              <MoonIcon weight="duotone" aria-hidden className="col-start-1 row-start-1 size-[18px] transition duration-500 dark:scale-50 dark:-rotate-90 dark:opacity-0" />
              <SunIcon weight="duotone" aria-hidden className="col-start-1 row-start-1 size-[18px] scale-50 rotate-90 opacity-0 transition duration-500 dark:scale-100 dark:rotate-0 dark:opacity-100" />
            </button>

            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={t.menu}
              className={`${ICON_BTN} lg:hidden`}
            >
              <span className={`col-start-1 row-start-1 h-[1.5px] w-[18px] rounded-full bg-current transition duration-300 ${mobileOpen ? 'rotate-45' : '-translate-y-[3.5px]'}`} />
              <span className={`col-start-1 row-start-1 h-[1.5px] w-[18px] rounded-full bg-current transition duration-300 ${mobileOpen ? '-rotate-45' : 'translate-y-[3.5px]'}`} />
            </button>
          </div>

          {/* Nội dung menu mobile: nằm trong vỏ nền đã nở xuống */}
          <div
            ref={mobileRef}
            id="mobile-menu"
            className={`absolute inset-x-0 top-12 max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain px-3 pt-1 pb-3 transition-[opacity,visibility] duration-300 lg:hidden ${
              mobileOpen ? 'visible opacity-100' : 'pointer-events-none invisible opacity-0'
            }`}
          >
            <div className="mx-1 mb-3 h-px bg-(--fg)/10" />
            <p {...stagger(0)} className={`${stagger(0).className} px-1 pb-2 text-xs font-medium text-(--fg)/45`}>
              {t.nav.services}
            </p>
            <ul className="grid grid-cols-2 gap-1.5">
              {SERVICES.map((s, i) => (
                <li key={s.slug} {...stagger(i + 1)}>
                  <a href={defeatUrl(lang, `/services/${s.slug}`)} onClick={closeMobile} className={`group/item flex h-full flex-col gap-2.5 rounded-2xl bg-(--fg)/[0.04] p-3 transition-colors active:bg-(--fg)/[0.08] ${FOCUS}`}>
                    <span className={ICON_TILE}>
                      <s.icon weight="duotone" aria-hidden className="size-4" />
                    </span>
                    <span className="text-[13px] leading-tight font-semibold">{t.services[s.slug].title}</span>
                  </a>
                </li>
              ))}
            </ul>

            <p {...stagger(7)} className={`${stagger(7).className} px-1 pt-4 pb-2 text-xs font-medium text-(--fg)/45`}>
              {t.nav.products}
            </p>
            <a
              href={defeatUrl(lang, `/products/${product.slug}`)}
              onClick={closeMobile}
              {...stagger(8)}
              className={`${stagger(8).className} flex items-center gap-3 rounded-2xl bg-(--fg)/[0.04] p-2.5 active:bg-(--fg)/[0.08] ${FOCUS}`}
            >
              <img src={product.icon} alt="" width={48} height={48} className="size-12 shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{product.title}</span>
                <span className="block text-[13px] text-(--fg)/55">
                  {h.priceFrom} <span className={RED}>{formatVnd(product.priceVnd, lang)}</span>
                </span>
              </span>
              <ArrowRightIcon weight="bold" aria-hidden className="mr-1 size-4 text-(--fg)/40" />
            </a>

            <div {...stagger(9)} className={`${stagger(9).className} mt-4 grid grid-cols-2 gap-1.5`}>
              <a href={defeatUrl(lang, '/contact-info')} onClick={closeMobile} className={`${BTN_GHOST} h-11`}>
                {t.nav.contact}
              </a>
              <a href={defeatUrl(lang, '/payment')} onClick={closeMobile} className={`${BTN_GHOST} h-11`}>
                {t.nav.payment}
              </a>
            </div>
            <a href={defeatUrl(lang, '/contact')} onClick={closeMobile} {...stagger(10)} className={`${stagger(10).className} ${BTN_RED} mt-1.5 h-12`}>
              {h.quote} <ArrowRightIcon weight="bold" aria-hidden className="size-4" />
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
