import { Button } from "@defeat/ui/components/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@defeat/ui/components/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@defeat/ui/components/dropdown-menu";
import { ScrollArea } from "@defeat/ui/components/scroll-area";
import { Separator } from "@defeat/ui/components/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@defeat/ui/components/tooltip";
import { host } from "@defeat/ui/lib/brand";
import { Fragment } from "react";
import { Link, NavLink } from "react-router";
import { ChevronIcon, ChevronsIcon, ExternalIcon, PanelIcon } from "~/components/icons";
import { SearchTrigger } from "~/components/search";
import { links } from "~/config/site";
import { byKind, type Space } from "~/lib/help";

export function SpaceIcon({ space, size = "md" }: { space: Space; size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-14 rounded-2xl text-xl" : "size-9 rounded-lg text-sm";
  return (
    <span
      aria-hidden
      className={`${box} grid shrink-0 place-items-center overflow-hidden bg-white/[0.06] font-semibold text-white/80 ring-1 ring-white/10`}
    >
      {space.logo ? <img src={space.logo} alt="" className="size-full object-cover" /> : space.title.charAt(0)}
    </span>
  );
}

export function SpaceSwitcher({ spaces, current, onNavigate }: { spaces: Space[]; current: Space; onNavigate?: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-auto w-full justify-start gap-3 rounded-xl bg-white/[0.03] p-2 text-left ring-1 ring-white/10 hover:bg-white/[0.06] dark:hover:bg-white/[0.06]"
        >
          <SpaceIcon space={current} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-white">{current.title}</span>
            <span className="block truncate text-xs font-normal text-white/45">{current.description}</span>
          </span>
          <ChevronsIcon className="text-white/40" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="dark max-h-[70vh] w-(--radix-dropdown-menu-trigger-width) min-w-72 bg-[#0b0b0b] text-white ring-1 ring-white/12"
      >
        {byKind(spaces).map((k, i) => (
          <Fragment key={k.kind}>
            {i > 0 && <DropdownMenuSeparator />}
            <DropdownMenuGroup>
              <DropdownMenuLabel>{k.label}</DropdownMenuLabel>
              {k.spaces.map((s) => (
                <DropdownMenuItem key={s.slug} asChild className="gap-3 py-1.5">
                  <Link to={"/" + s.slug} onClick={onNavigate} aria-current={s === current ? "true" : undefined}>
                    <SpaceIcon space={s} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{s.title}</span>
                      <span className="block truncate text-xs text-white/45">{s.description}</span>
                    </span>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const item = ({ isActive }: { isActive: boolean }) =>
  `-ml-px block border-l py-1.5 pr-2 pl-3 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white/50 motion-reduce:transition-none ${
    isActive ? "border-white font-medium text-white" : "border-transparent text-white/55 hover:border-white/30 hover:text-white"
  }`;

export function PageTree({ space, onNavigate }: { space: Space; onNavigate?: () => void }) {
  return (
    <nav aria-label={`Bài viết về ${space.title}`} className="space-y-1">
      <NavLink
        to={"/" + space.slug}
        end
        onClick={onNavigate}
        className={({ isActive }) =>
          `block rounded-lg px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${isActive ? "bg-white/[0.08] font-medium text-white" : "text-white/60 hover:text-white"}`
        }
      >
        Tổng quan
      </NavLink>
      {space.sections.map((s) => (
        <Collapsible key={s.slug} defaultOpen>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className="h-8 w-full justify-between px-2 text-sm font-medium text-white/85 hover:bg-white/[0.05] dark:hover:bg-white/[0.05]"
            >
              {s.title}
              <ChevronIcon className="text-white/40 transition-transform group-data-[state=open]/button:rotate-90 motion-reduce:transition-none" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="mt-0.5 mb-2 ml-2 border-l border-white/10">
              {s.articles.map((a) => (
                <li key={a.slug}>
                  <NavLink to={"/" + a.slug} end onClick={onNavigate} className={item}>
                    {a.title}
                  </NavLink>
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </nav>
  );
}

export function Sidebar({
  spaces,
  space,
  onNavigate,
  onCollapse,
}: {
  spaces: Space[];
  space: Space;
  onNavigate?: () => void;
  onCollapse?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="space-y-3 p-4 pb-3">
        <SpaceSwitcher spaces={spaces} current={space} onNavigate={onNavigate} />
        <SearchTrigger onOpen={onNavigate} className="rounded-lg" />
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="px-4 pt-1 pb-8">
          <PageTree space={space} onNavigate={onNavigate} />
        </div>
      </ScrollArea>
      <Separator className="bg-white/10" />
      <div className="flex items-center gap-1 p-3">
        <Button asChild variant="ghost" size="sm" className="text-white/55 hover:text-white">
          <a href={links.home}>
            {host(links.home)}
            <ExternalIcon />
          </a>
        </Button>
        {onCollapse && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Thu gọn thanh bên"
                onClick={onCollapse}
                className="ml-auto text-white/55 hover:text-white"
              >
                <PanelIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Thu gọn thanh bên</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
}

export function SpaceList({ spaces, onNavigate }: { spaces: Space[]; onNavigate?: () => void }) {
  return (
    <nav aria-label="Sản phẩm và dịch vụ" className="space-y-6">
      {byKind(spaces).map((k) => (
        <div key={k.kind}>
          <p className="px-2 text-xs font-medium text-white/40">{k.label}</p>
          <ul className="mt-2 space-y-1">
            {k.spaces.map((s) => (
              <li key={s.slug}>
                <Link
                  to={"/" + s.slug}
                  onClick={onNavigate}
                  className="flex items-center gap-3 rounded-lg p-2 text-sm text-white/80 outline-none hover:bg-white/[0.05] hover:text-white focus-visible:ring-2 focus-visible:ring-white/50"
                >
                  <SpaceIcon space={s} />
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
