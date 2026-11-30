import { CheckIcon, InfoIcon, WarningIcon, XIcon } from '@phosphor-icons/react';
import { useSyncExternalStore } from 'react';

type Kind = 'success' | 'error' | 'info';
type Item = { id: number; kind: Kind; title: string; desc?: string; out?: boolean };

let items: Item[] = [];
let seq = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const set = (next: Item[]) => {
  items = next;
  emit();
};

function dismiss(id: number) {
  set(items.map((t) => (t.id === id ? { ...t, out: true } : t)));
  setTimeout(() => set(items.filter((t) => t.id !== id)), 260);
}

export function toast(title: string, opts: { kind?: Kind; desc?: string; ms?: number } = {}) {
  const id = ++seq;
  set([...items.slice(-3), { id, kind: opts.kind ?? 'success', title, desc: opts.desc }]);
  setTimeout(() => dismiss(id), opts.ms ?? 2600);
}

const ICON = {
  success: { I: CheckIcon, cls: 'gloss text-white' },
  error: { I: WarningIcon, cls: 'bg-[#f59e0b] text-white' },
  info: { I: InfoIcon, cls: 'bg-(--fg) text-(--bg)' },
};

export function Toaster() {
  const list = useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => items,
    () => items,
  );
  return (
    <ol aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[70] flex flex-col items-center gap-2 px-4">
      {list.map((t) => {
        const { I, cls } = ICON[t.kind];
        return (
          <li
            key={t.id}
            role="status"
            className={`pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-(--island)/90 p-2.5 pr-3 shadow-[0_0_0_1px_var(--edge),0_18px_40px_-16px_rgb(0_0_0/0.45)] backdrop-blur-xl transition-all duration-300 ease-(--ease-spring) starting:translate-y-6 starting:scale-95 starting:opacity-0 ${
              t.out ? 'translate-y-2 scale-95 opacity-0' : ''
            }`}
          >
            <span className={`grid size-8 shrink-0 place-items-center rounded-xl ${cls}`}>
              <I weight="bold" className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{t.title}</span>
              {t.desc && <span className="block truncate text-xs text-(--fg)/55">{t.desc}</span>}
            </span>
            <button type="button" aria-label="Close" onClick={() => dismiss(t.id)} className="grid size-7 place-items-center rounded-lg text-(--fg)/40 transition hover:bg-(--fg)/[0.06] hover:text-(--fg)">
              <XIcon weight="bold" className="size-3.5" />
            </button>
          </li>
        );
      })}
    </ol>
  );
}
