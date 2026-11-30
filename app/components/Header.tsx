import { useState } from 'react';
import { DISCORD, LANGS, TEXT, setLang, type Lang } from '../i18n';
import { useRefraction } from './useRefraction';

const MENU_ID = 'site-menu';

function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}

// Viên kính nhỏ bên trong thanh: không blur lồng nhau (tốn GPU, lại chỉ blur được chính thanh kính)
const PILL = 'rounded-full bg-(--fg)/[0.07] shadow-[inset_0_1px_0_var(--glass-rim),inset_0_-1px_0_var(--glass-edge)]';
const ICON_BTN =
  'grid size-10 cursor-pointer place-items-center rounded-full text-(--fg)/70 transition-colors hover:bg-(--fg)/[0.07] hover:text-(--fg) focus-visible:outline-2 focus-visible:outline-[#e72023]';

export function Header({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const links = [
    { href: '#features', label: t.nav.features },
    { href: DISCORD, label: t.nav.community, external: true },
  ];

  const [barRef, barFilter] = useRefraction<HTMLDivElement>(28);
  // Menu nằm đè lên chữ lớn nên mờ và phủ màu đậm hơn thanh để dễ đọc (iOS 26 cũng làm vậy)
  const [menuRef, menuFilter] = useRefraction<HTMLDivElement>(28, 60, 16);

  // "Giọt kính" trượt theo link đang được rê chuột hoặc focus
  const [drop, setDrop] = useState({ x: 0, w: 0, on: false });
  const follow = (e: { currentTarget: HTMLElement }) =>
    setDrop({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth, on: true });
  const hide = () => setDrop((d) => ({ ...d, on: false }));

  return (
    <header className="group/hdr fixed inset-x-3 top-3 z-20 mx-auto max-w-4xl sm:top-5">
      {barFilter}
      {menuFilter}

      <div ref={barRef} className="glass flex h-14 items-center gap-1 rounded-full pr-2 pl-5">
        <a href="/" className="mr-4 shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e72023]">
          <img src="/defeat-text.png" alt="DEFEAT" width={1354} height={279} className="h-[18px] w-auto" />
        </a>

        <nav onPointerLeave={hide} className="relative hidden items-center md:flex">
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 transition-[left,width,opacity] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] ${PILL}`}
            style={{ left: drop.x, width: drop.w, opacity: drop.on ? 1 : 0 }}
          />
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              {...(l.external && { target: '_blank', rel: 'noreferrer' })}
              onPointerEnter={follow}
              onFocus={follow}
              onBlur={hide}
              className="relative rounded-full px-4 py-2 text-sm font-medium text-(--fg)/70 transition-colors outline-none hover:text-(--fg) focus-visible:text-(--fg)"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Đổi ngôn ngữ tại chỗ, URL giữ nguyên */}
        <div role="group" aria-label={t.language} className="ml-auto flex rounded-full bg-(--fg)/[0.05] p-0.5 text-xs font-semibold">
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              lang={l.code}
              title={l.name}
              aria-label={l.name}
              aria-pressed={l.code === lang}
              onClick={() => setLang(l.code)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full py-1.5 pr-2.5 pl-1.5 uppercase transition focus-visible:outline-2 focus-visible:outline-[#e72023] ${
                l.code === lang ? `text-(--fg) ${PILL}` : 'text-(--fg)/50 opacity-70 hover:text-(--fg) hover:opacity-100'
              }`}
            >
              <img
                src={l.flag}
                alt=""
                width={16}
                height={16}
                className="size-4 rounded-full object-cover shadow-[0_0_0_1px_var(--glass-edge)]"
              />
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

        {/* Popover gốc của trình duyệt: tự đóng khi bấm ra ngoài / Esc, tự báo trạng thái mở cho trình đọc màn hình */}
        <button type="button" popoverTarget={MENU_ID} aria-label={t.menu} className={ICON_BTN}>
          <span className="col-start-1 row-start-1 h-[1.5px] w-[18px] -translate-y-[3.5px] rounded-full bg-current transition duration-300 group-has-[:popover-open]/hdr:translate-y-0 group-has-[:popover-open]/hdr:rotate-45" />
          <span className="col-start-1 row-start-1 h-[1.5px] w-[18px] translate-y-[3.5px] rounded-full bg-current transition duration-300 group-has-[:popover-open]/hdr:translate-y-0 group-has-[:popover-open]/hdr:-rotate-45" />
        </button>
      </div>

      <div
        ref={menuRef}
        id={MENU_ID}
        popover="auto"
        className="glass fixed inset-auto [--glass-bg:color-mix(in_srgb,var(--bg)_55%,transparent)] top-[4.75rem] right-[max(0.75rem,calc((100vw-56rem)/2))] m-0 w-[min(20rem,calc(100vw-1.5rem))] origin-top-right scale-90 rounded-[1.75rem] border-0 p-2 text-(--fg) opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] open:scale-100 open:opacity-100 sm:top-[5.25rem] starting:open:scale-90 starting:open:opacity-0"
      >
        <nav aria-label={t.menu} className="flex flex-col">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              {...(l.external && { target: '_blank', rel: 'noreferrer' })}
              onClick={() => menuRef.current?.hidePopover()}
              className="rounded-[1.25rem] px-4 py-3 text-lg font-medium font-stretch-semi-expanded transition-colors hover:bg-(--fg)/[0.07] focus-visible:bg-(--fg)/[0.07] focus-visible:outline-none"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
