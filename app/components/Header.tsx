export const DISCORD = 'https://discord.gg/mCKAHD7SM2';

function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}

// Không dùng backdrop-blur: header nằm đè lên canvas đang chạy, blur sẽ phải tính lại mỗi frame.
export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-20 border-b border-(--fg)/10 bg-(--bg)/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-10 px-6">
        <a href="/" className="shrink-0">
          <img src="/defeat-text.png" alt="DEFEAT" width={1354} height={279} className="h-5 w-auto" />
        </a>
        <nav className="hidden gap-7 text-sm text-(--fg)/70 md:flex">
          <a href="#features" className="hover:text-(--fg)">
            Tính năng
          </a>
          <a href={DISCORD} target="_blank" rel="noreferrer" className="hover:text-(--fg)">
            Cộng đồng
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Đổi giao diện sáng/tối"
            className="grid size-9 cursor-pointer place-items-center rounded-md text-(--fg)/70 hover:bg-(--fg)/10 hover:text-(--fg)"
          >
            {/* Icon do CSS chọn theo class .dark, nên HTML prerender luôn khớp lúc hydrate */}
            <svg className="size-[18px] dark:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
            </svg>
            <svg className="hidden size-[18px] dark:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          </button>
          <a
            href={DISCORD}
            target="_blank"
            rel="noreferrer"
            className="rounded-md bg-(--fg)/10 px-3 py-1.5 text-sm font-medium hover:bg-(--fg)/15"
          >
            Tham gia
          </a>
        </div>
      </div>
    </header>
  );
}
