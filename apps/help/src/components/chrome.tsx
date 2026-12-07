import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@defeat/ui/components/sheet";
import { host } from "@defeat/ui/lib/brand";
import { useState } from "react";
import { Link } from "react-router";
import { ArrowIcon, BrandMark, MenuIcon, SearchIcon } from "~/components/icons";
import { SearchTrigger, useSearch } from "~/components/search";
import { Sidebar, SpaceList } from "~/components/sidebar";
import { contact, links } from "~/config/site";
import type { Space } from "~/lib/help";

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-white/50";

function MobileNav({ spaces, space }: { spaces: Space[]; space?: Space }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Mở menu"
          className="rounded-full text-white/80 ring-1 ring-white/10 hover:text-white lg:hidden"
        >
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="dark w-[86%] max-w-sm gap-0 border-white/10 bg-black p-0 text-white">
        <SheetHeader className="border-b border-white/10 px-5 py-4">
          <SheetTitle className="text-white">Trung tâm trợ giúp</SheetTitle>
          <SheetDescription className="sr-only">Tìm kiếm và danh mục bài viết</SheetDescription>
        </SheetHeader>
        {space ? (
          <div className="min-h-0 flex-1">
            <Sidebar spaces={spaces} space={space} onNavigate={close} />
          </div>
        ) : (
          <div className="flex-1 space-y-6 overflow-y-auto p-4">
            <SearchTrigger onOpen={close} className="rounded-lg" />
            <SpaceList spaces={spaces} onNavigate={close} />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function Header({ spaces, space, docs }: { spaces: Space[]; space?: Space; docs: boolean }) {
  const openSearch = useSearch();
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/75 backdrop-blur-xl">
      <div className={`flex h-16 items-center gap-3 px-4 sm:px-6 ${docs ? "" : "mx-auto max-w-7xl"}`}>
        <MobileNav spaces={spaces} space={docs ? space : undefined} />
        <a
          href={links.home}
          aria-label={`DEFEAT, về ${host(links.home)}`}
          className={`${FOCUS} flex shrink-0 items-center gap-2.5 rounded-md`}
        >
          <BrandMark className="h-6 w-auto text-white" />
          <img src="/defeat-text.svg" alt="" width={68} height={14} className="hidden h-3.5 w-auto sm:block" />
        </a>
        <span aria-hidden className="h-5 w-px bg-white/15" />
        <Link to="/" className={`${FOCUS} rounded-md text-sm font-medium whitespace-nowrap text-white/80 hover:text-white`}>
          Trợ giúp
        </Link>
        <div className={`ml-auto hidden w-full max-w-xs md:block ${docs ? "lg:hidden" : ""}`}>
          <SearchTrigger />
        </div>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Tìm bài viết"
          onClick={() => openSearch()}
          className="ml-auto rounded-full text-white/80 hover:text-white md:hidden"
        >
          <SearchIcon className="size-5" />
        </Button>
        <Button asChild variant="brand-outline" className={`h-9 px-4 ${docs ? "lg:ml-auto" : ""}`}>
          <a href={links.contact}>
            <span className="hidden sm:inline">Liên hệ hỗ trợ</span>
            <span className="sm:hidden">Hỗ trợ</span>
          </a>
        </Button>
      </div>
    </header>
  );
}

export function SupportCta() {
  return (
    <Card aria-labelledby="support-cta" className="relative gap-0 overflow-hidden rounded-[28px] bg-[#0b0b0b] p-6 ring-white/12 sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_100%_0%,rgb(255_255_255/0.08),transparent_60%)]"
      />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="support-cta" className="text-lg font-semibold tracking-tight text-white">
            Chưa tìm thấy câu trả lời?
          </h2>
          <p className="mt-1.5 text-sm text-white/55">
            Gửi yêu cầu cho DEFEAT hoặc viết cho{" "}
            <a
              href={`mailto:${contact.email}`}
              className={`${FOCUS} rounded-sm text-white underline decoration-white/30 underline-offset-4 hover:decoration-white`}
            >
              {contact.email}
            </a>
            .
          </p>
        </div>
        <Button asChild variant="brand" size="pill">
          <a href={links.contact}>
            Liên hệ hỗ trợ
            <ArrowIcon />
          </a>
        </Button>
      </div>
    </Card>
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
      <div
        aria-hidden
        className="absolute inset-x-0 -top-px h-px bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.25),transparent)]"
      />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto]">
        <div>
          <a href={links.home} aria-label={host(links.home)} className={`${FOCUS} inline-flex items-center gap-2.5 rounded-md`}>
            <BrandMark className="h-6 w-auto text-white" />
            <img src="/defeat-text.svg" alt="" width={68} height={14} className="h-3.5 w-auto" />
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/45">Trung tâm trợ giúp dành cho khách hàng của DEFEAT.</p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a href={links.home} className={`${FOCUS} rounded-sm text-white/60 hover:text-white`}>
              {host(links.home)}
            </a>
            <a href={links.contact} className={`${FOCUS} rounded-sm text-white/60 hover:text-white`}>
              Liên hệ
            </a>
          </div>
        </div>
        <ul aria-label="Kênh liên hệ" className="grid grid-cols-2 gap-x-10 gap-y-5">
          {channels.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                {...(c.href.startsWith("http") && { target: "_blank", rel: "noopener" })}
                className={`${FOCUS} group block rounded-sm`}
              >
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
