import { useId, useState } from "react";
import { useNavigate } from "react-router";
import { SearchIcon } from "~/components/icons";
import { type Entry, FOCUS, groupTitle, search } from "~/lib/help";

/** Combobox over page titles/descriptions (WAI-ARIA combobox with listbox popup). */
export function Search({ pages, large, onNavigate }: { pages: Entry[]; large?: boolean; onNavigate?: () => void }) {
  const id = useId();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const hits = search(pages, query).slice(0, 8);
  const shown = open && query.trim() !== "";

  const go = (p: Entry) => {
    setQuery("");
    setOpen(false);
    onNavigate?.();
    navigate("/" + p.slug);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      if (hits.length) setActive((i) => (i + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length);
    } else if (e.key === "Enter" && shown && hits[active]) {
      e.preventDefault();
      go(hits[active]);
    } else if (e.key === "Escape") {
      if (shown) e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <SearchIcon className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-white/40 ${large ? "left-5 size-5" : "left-3 size-4"}`} />
      <input
        type="search"
        role="combobox"
        aria-label="Tìm bài viết"
        aria-expanded={shown}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={shown && hits[active] ? `${id}-${active}` : undefined}
        autoComplete="off"
        placeholder={large ? "Tìm bài viết, ví dụ: thanh toán" : "Tìm bài viết"}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className={`${FOCUS} w-full rounded-full bg-white/[0.04] text-white ring-1 ring-white/12 transition-colors placeholder:text-white/40 hover:bg-white/[0.06] motion-reduce:transition-none ${large ? "h-14 pr-5 pl-13 text-base" : "h-10 pr-3 pl-9 text-sm"}`}
      />
      {shown && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl bg-[#0b0b0b]/95 p-1.5 text-left shadow-2xl ring-1 ring-white/12 backdrop-blur-xl">
          <ul id={`${id}-list`} role="listbox" aria-label="Kết quả tìm kiếm">
            {hits.map((p, i) => (
              <li
                key={p.slug}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => setActive(i)}
                onClick={() => go(p)}
                className={`cursor-pointer rounded-xl px-3 py-2.5 ${i === active ? "bg-white/[0.08]" : ""}`}
              >
                <span className="block text-[11px] text-white/40">{p.slug === p.group.slug ? "Danh mục" : groupTitle(p.group)}</span>
                <span className="block text-sm font-medium text-white">{p.title}</span>
                {p.description && <span className="mt-0.5 block truncate text-xs text-white/50">{p.description}</span>}
              </li>
            ))}
          </ul>
          {hits.length === 0 && <p className="px-3 py-2.5 text-sm text-white/50">Không có bài viết nào khớp.</p>}
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {shown ? `${hits.length} kết quả` : ""}
      </p>
    </div>
  );
}
