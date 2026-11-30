import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react';
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type KeyboardEvent } from 'react';

type Props = { name: string; options: string[]; placeholder?: string; defaultValue?: string; className?: string; invalid?: boolean; onChange?: (v: string) => void };

export const Select = forwardRef<{ focus: () => void }, Props>(function Select({ name, options, placeholder, defaultValue = '', className = '', invalid, onChange }, ref) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ s: '', t: 0 });
  const id = useId();

  useImperativeHandle(ref, () => ({ focus: () => btn.current?.focus() }));

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!btn.current?.parentElement?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.children[hi]?.scrollIntoView({ block: 'nearest' });
  }, [hi, open]);

  const show = () => {
    setHi(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const pick = (i: number) => {
    const v = options[i];
    setValue(v);
    onChange?.(v);
    setOpen(false);
    btn.current?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const last = options.length - 1;
    const move = (i: number) => {
      e.preventDefault();
      if (!open) return show();
      setHi(Math.min(last, Math.max(0, i)));
    };
    if (e.key === 'ArrowDown') move(hi + 1);
    else if (e.key === 'ArrowUp') move(hi - 1);
    else if (e.key === 'Home') move(0);
    else if (e.key === 'End') move(last);
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open ? pick(hi) : show();
    } else if (e.key === 'Escape' || e.key === 'Tab') setOpen(false);
    else if (e.key.length === 1) {
      const now = Date.now();
      typed.current = { s: (now - typed.current.t > 600 ? '' : typed.current.s) + e.key.toLowerCase(), t: now };
      const i = options.findIndex((o) => o.toLowerCase().startsWith(typed.current.s));
      if (i >= 0) open ? setHi(i) : (setValue(options[i]), onChange?.(options[i]));
    }
  };

  return (
    <div className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        ref={btn}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-invalid={invalid || undefined}
        aria-activedescendant={open ? `${id}-${hi}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
        className={`flex items-center justify-between gap-2 text-left ${className} ${invalid ? 'shadow-[inset_0_0_0_1.5px_#f59e0b]!' : ''} ${open ? 'shadow-[inset_0_0_0_1.5px_#e72023,0_0_0_4px_rgb(231_32_35/0.12)]!' : ''}`}
      >
        <span className={`truncate ${value ? '' : 'text-(--fg)/35'}`}>{value || placeholder}</span>
        <CaretDownIcon weight="bold" className={`size-4 shrink-0 text-(--fg)/45 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          ref={list}
          id={id}
          role="listbox"
          className="absolute top-[calc(100%+6px)] left-0 z-30 max-h-72 w-max min-w-full max-w-[min(24rem,calc(100vw-3rem))] origin-top overflow-auto [scrollbar-width:thin] overscroll-contain rounded-2xl bg-(--island) p-1.5 shadow-[0_0_0_1px_var(--edge),0_24px_48px_-16px_rgb(0_0_0/0.45)] transition duration-200 ease-(--ease-spring) starting:-translate-y-1 starting:scale-95 starting:opacity-0"
          data-lenis-prevent
        >
          {options.map((o, i) => (
            <li
              key={o}
              id={`${id}-${i}`}
              role="option"
              aria-selected={o === value}
              onPointerEnter={() => setHi(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(i)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors ${i === hi ? 'bg-(--fg)/[0.06]' : ''} ${o === value ? 'font-semibold text-[#e72023]' : ''}`}
            >
              <span className="truncate">{o}</span>
              {o === value && <CheckIcon weight="bold" className="size-4 shrink-0" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
