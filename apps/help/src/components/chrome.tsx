import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@defeat/ui/components/sheet";
import type { Group } from "@defeat/docs-kit/content";
import { useState } from "react";
import { Link, NavLink } from "react-router";
import { ArrowIcon, BrandMark, CloseIcon, MenuIcon } from "~/components/icons";
import { Search } from "~/components/search";
import { host } from "@defeat/ui/lib/brand";
import { contact, links } from "~/config/site";
import { articles, type Entry, FOCUS, groupTitle } from "~/lib/help";

// Slanted pill from apps/main (cta.tsx): a skewed backdrop behind upright text.
const SLANT = "absolute inset-0 -z-10 -skew-x-[14deg] rounded-[9px] transition-colors duration-300 motion-reduce:transition-none";

export function SlantLink({ href, children, solid }: { href: string; children: React.ReactNode; solid?: boolean }) {
  return (
    <a
      href={href}
      className={`${FOCUS} group relative isolate inline-flex h-10 shrink-0 items-center justify-center gap-2 px-4 text-sm font-semibold ${solid ? "text-black" : "text-white"}`}
    >
      <span aria-hidden className={`${SLANT} ${solid ? "bg-white group-hover:bg-white/85" : "bg-white/[0.05] ring-1 ring-white/12 group-hover:bg-white/12"}`} />
      {children}
    </a>
  );
}

export function SideNav({ groups, onNavigate }: { groups: Group[]; onNavigate?: () => void }) {
  const item = ({ isActive }: { isActive: boolean }) =>
    `${FOCUS} block rounded-lg px-3 py-1.5 transition-colors motion-reduce:transition-none ${isActive ? "bg-white/[0.08] font-medium text-white" : "text-white/55 hover:text-white"}`;
  return (
    <nav aria-label="Danh mục bài viết" className="text-sm">
      {groups.map((g) => {
        const list = articles(g).filter((p) => p.slug);
        if (!g.slug && !list.length) return null;
        return (
          <div key={g.slug} className="mb-6">
            {g.slug ? (
              <NavLink to={"/" + g.slug} end onClick={onNavigate} className={({ isActive }) => `${FOCUS} block rounded-lg px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase ${isActive ? "bg-white/[0.08] text-white" : "text-white/40 hover:text-white"}`}>
                {groupTitle(g)}
              </NavLink>
            ) : (
              <p className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-white/40 uppercase">{groupTitle(g)}</p>
            )}
            <ul className="mt-1 space-y-0.5">
              {list.map((p) => (
                <li key={p.slug}>
                  <NavLink to={"/" + p.slug} end onClick={onNavigate} className={item}>
                    {p.title}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function MobileNav({ groups, pages }: { groups: Group[]; pages: Entry[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Mở menu"
        className={`${FOCUS} flex size-10 items-center justify-center rounded-full bg-white/[0.04] text-white/80 ring-1 ring-white/10 hover:bg-white/[0.08] hover:text-white lg:hidden`}
      >
        <MenuIcon className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" showCloseButton={false} className="dark w-[86%] max-w-sm gap-0 border-white/10 bg-black p-0 text-white">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
          <SheetTitle className="text-sm font-semibold text-white">Trung tâm trợ giúp</SheetTitle>
          <SheetDescription className="sr-only">Tìm kiếm và danh mục bài viết</SheetDescription>
          <button type="button" aria-label="Đóng menu" onClick={close} className={`${FOCUS} flex size-10 items-center justify-center rounded-full text-white/70 hover:bg-white/[0.08] hover:text-white`}>
            <CloseIcon className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <div className="mb-6 px-2">
            <Search pages={pages} onNavigate={close} />
          </div>
          <NavLink to="/" end onClick={close} className={({ isActive }) => `${FOCUS} mb-4 block rounded-lg px-3 py-1.5 text-sm ${isActive ? "bg-white/[0.08] font-medium text-white" : "text-white/55 hover:text-white"}`}>
            Trang chủ trợ giúp
          </NavLink>
          <SideNav groups={groups} onNavigate={close} />
        </div>
        <div className="border-t border-white/10 p-5">
          <SlantLink href={links.contact} solid>
            Liên hệ hỗ trợ
          </SlantLink>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function Header({ groups, pages, home }: { groups: Group[]; pages: Entry[]; home: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-5 sm:px-8">
        <MobileNav groups={groups} pages={pages} />
        <a href={links.home} aria-label={`DEFEAT, về ${host(links.home)}`} className={`${FOCUS} flex shrink-0 items-center gap-2.5 rounded-md`}>
          <BrandMark className="h-6 w-auto text-white" />
          <img src="/defeat-text.svg" alt="" width={68} height={14} className="hidden h-3.5 w-auto sm:block" />
        </a>
        <span aria-hidden className="h-5 w-px bg-white/15" />
        <Link to="/" className={`${FOCUS} rounded-md text-sm font-medium whitespace-nowrap text-white/80 hover:text-white`}>
          Trợ giúp
        </Link>
        <div className={`ml-auto w-full max-w-xs ${home ? "hidden" : "hidden md:block"}`}>
          <Search pages={pages} />
        </div>
        <div className={home ? "ml-auto" : "ml-auto md:ml-2"}>
          <SlantLink href={links.contact}>
            <span className="hidden sm:inline">Liên hệ hỗ trợ</span>
            <span className="sm:hidden">Hỗ trợ</span>
          </SlantLink>
        </div>
      </div>
    </header>
  );
}

export function SupportCta() {
  return (
    <section aria-labelledby="support-cta" className="relative overflow-hidden rounded-[28px] bg-[#0b0b0b] p-6 ring-1 ring-white/12 sm:p-8">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_100%_0%,rgb(255_255_255/0.08),transparent_60%)]" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="support-cta" className="text-lg font-semibold tracking-tight text-white">
            Chưa tìm thấy câu trả lời?
          </h2>
          <p className="mt-1.5 text-sm text-white/55">
            Gửi yêu cầu cho DEFEAT hoặc viết cho{" "}
            <a href={`mailto:${contact.email}`} className={`${FOCUS} rounded-sm text-white underline decoration-white/30 underline-offset-4 hover:decoration-white`}>
              {contact.email}
            </a>
            .
          </p>
        </div>
        <SlantLink href={links.contact} solid>
          Liên hệ hỗ trợ
          <ArrowIcon className="size-4" />
        </SlantLink>
      </div>
    </section>
  );
}

export function Footer() {
  const channels = [
    { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { label: "Điện thoại", value: contact.phone, href: `tel:${contact.tel}` },
    { label: "Zalo", value: contact.phone, href: contact.zalo },
    { label: "Telegram", value: contact.telegramHandle, href: contact.telegram },
  ];
  return (
    <footer className="relative mt-24 border-t border-white/10">
      <div aria-hidden className="absolute inset-x-0 -top-px h-px bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.25),transparent)]" />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto]">
        <div>
          <a href={links.home} aria-label={host(links.home)} className={`${FOCUS} inline-flex items-center gap-2.5 rounded-md`}>
            <BrandMark className="h-6 w-auto text-white" />
            <img src="/defeat-text.svg" alt="" width={68} height={14} className="h-3.5 w-auto" />
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/45">Trung tâm trợ giúp dành cho khách hàng của DEFEAT.</p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a href={links.home} className={`${FOCUS} rounded-sm text-white/60 hover:text-white`}>{host(links.home)}</a>
            <a href={links.contact} className={`${FOCUS} rounded-sm text-white/60 hover:text-white`}>Liên hệ</a>
          </div>
        </div>
        <ul aria-label="Kênh liên hệ" className="grid grid-cols-2 gap-x-10 gap-y-5">
          {channels.map((c) => (
            <li key={c.label}>
              <a href={c.href} {...(c.href.startsWith("http") && { target: "_blank", rel: "noopener" })} className={`${FOCUS} group block rounded-sm`}>
                <span className="block text-[11px] text-white/35 group-hover:text-white/70">{c.label}</span>
                <span className="mt-0.5 block text-sm font-semibold text-white/80 tabular-nums group-hover:text-white">{c.value}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-10 text-xs text-white/30 sm:px-8">© DEFEAT</p>
    </footer>
  );
}
