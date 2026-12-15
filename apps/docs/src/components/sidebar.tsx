import type { Folder, Node } from "fumadocs-core/page-tree";
import { ChevronRight } from "defeat-icons-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { contains } from "~/lib/tree";

const ROW = "group relative flex w-full items-center gap-1.5 py-1.5 text-sm transition-colors";

function Icon({ icon }: { icon?: ReactNode }) {
  if (!icon) return null;
  return (
    <span className="flex size-5 shrink-0 items-center justify-center opacity-80 transition-opacity group-hover:opacity-100 [&>svg]:size-4">
      {icon}
    </span>
  );
}

function Row({
  url,
  active,
  nested,
  icon,
  children,
}: {
  url: string;
  active: boolean;
  nested: boolean;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Link
      prefetch="intent"
      to={url}
      aria-current={active ? "page" : undefined}
      className={`${ROW} ${
        nested ? "-ms-px border-s ps-4 pe-2.5" : "rounded-md px-2.5 hover:bg-fd-accent/50"
      } ${active ? "border-brand font-medium text-brand" : "border-transparent text-fd-muted-foreground hover:text-fd-foreground"}`}
    >
      <Icon icon={icon} />
      <span className="truncate">{children}</span>
    </Link>
  );
}

function Items({ nodes, url, nested, deep = false, skip }: { nodes: Node[]; url: string; nested: boolean; deep?: boolean; skip?: string }) {
  return (
    <ul className={nested ? `${deep ? "ms-[1.5625rem]" : "ms-[1.1875rem]"} flex flex-col border-s` : "-mx-2.5 flex flex-col gap-px"}>
      {nodes.map((n, i) => {
        if (n.type === "separator")
          return (
            <li key={i} className="mt-4 mb-1 px-2.5 text-xs font-medium text-fd-muted-foreground">
              {n.name}
            </li>
          );
        if (n.type === "page" && n.url === skip) return null;
        if (n.type === "page")
          return (
            <li key={n.url}>
              <Row url={n.url} active={n.url === url} nested={nested} icon={n.icon}>
                {n.name}
              </Row>
            </li>
          );
        return (
          <li key={n.$id ?? i} className="flex flex-col">
            <FolderItem folder={n} url={url} nested={nested} />
          </li>
        );
      })}
    </ul>
  );
}

/**
 * A folder without its own page that starts closed (defaultOpen: false), like a module of the function
 * reference: only the one holding the current page is open, so a page does not render every link.
 */
function CollapsibleFolder({ folder, url, nested }: { folder: Folder; url: string; nested: boolean }) {
  const [open, setOpen] = useState(() => contains(folder, url));
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`${ROW} rounded-md px-2.5 font-medium text-fd-muted-foreground hover:bg-fd-accent/50 hover:text-fd-foreground ${nested ? "-ms-px ps-4" : ""}`}
      >
        <Icon icon={folder.icon} />
        <span className="flex-1 truncate text-start">{folder.name}</span>
        <ChevronRight className={`size-3.5 shrink-0 transition-transform ${open ? "rotate-90" : ""}`} />
      </button>
      {open && (
        <div className="pb-1.5">
          <Items nodes={folder.children} url={url} nested deep={nested} />
        </div>
      )}
    </>
  );
}

function FolderItem({ folder, url, nested }: { folder: Folder; url: string; nested: boolean }) {
  if (!folder.index && folder.defaultOpen === false) return <CollapsibleFolder folder={folder} url={url} nested={nested} />;
  const open = contains(folder, url);
  const head = folder.index ? (
    <Row url={folder.index.url} active={folder.index.url === url} nested={nested} icon={folder.icon}>
      {folder.name}
    </Row>
  ) : (
    <p className={`${ROW} px-2.5 font-semibold text-fd-foreground ${nested ? "-ms-px ps-4" : ""}`}>
      <Icon icon={folder.icon} />
      <span className="truncate">{folder.name}</span>
    </p>
  );
  return (
    <>
      {head}
      {(open || !folder.index || folder.defaultOpen !== false) && folder.children.length > 0 && (
        <div className={nested ? "" : "pb-1.5"}>
          <Items nodes={folder.children} url={url} nested deep={nested} skip={folder.index?.url} />
        </div>
      )}
    </>
  );
}

export function Sidebar({ tab, url, label }: { tab?: Folder; url: string; label: string }) {
  if (!tab) return null;
  return (
    <nav aria-label={label}>
      <Items nodes={tab.children} url={url} nested={false} skip={tab.index?.url} />
    </nav>
  );
}
