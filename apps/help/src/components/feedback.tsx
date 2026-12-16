import { Button } from "@defeat/ui/components/button";
import { ArrowUpRight } from "defeat-icons-react";
import { ToggleGroup, ToggleGroupItem } from "@defeat/ui/components/toggle-group";
import { useEffect, useState } from "react";
import { links } from "~/config/site";

type Opinion = "good" | "bad";
type Saved = { opinion: Opinion; reasons: string[] };

const REASONS = ["Thiếu bước", "Sai thông tin", "Khó hiểu", "Khác"];

const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const DRAW = "[stroke-dasharray:1] motion-safe:animate-[fb-draw_0.55s_cubic-bezier(0.65,0,0.35,1)_both]";

const OPTIONS = [
  {
    value: "good",
    label: "Có",
    flip: "",
    tone: "hover:text-emerald-600 dark:hover:text-emerald-400 aria-pressed:border-emerald-500/50 aria-pressed:bg-emerald-500/10 aria-pressed:text-emerald-700 aria-pressed:hover:bg-emerald-500/15 dark:aria-pressed:border-emerald-400/40 dark:aria-pressed:bg-emerald-400/10 dark:aria-pressed:text-emerald-300",
  },
  {
    value: "bad",
    label: "Không",
    flip: "rotate-180",
    tone: "hover:text-rose-600 dark:hover:text-rose-400 aria-pressed:border-rose-500/50 aria-pressed:bg-rose-500/10 aria-pressed:text-rose-700 aria-pressed:hover:bg-rose-500/15 dark:aria-pressed:border-rose-400/40 dark:aria-pressed:bg-rose-400/10 dark:aria-pressed:text-rose-300",
  },
] as const;

function Thumb({ drawn, className = "" }: { drawn: boolean; className?: string }) {
  const draw = drawn ? DRAW : "";
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`size-4.5 shrink-0 ${className}`}>
      <path pathLength={1} className={draw} d="M3.5 10H7v9.5H3.5z" {...LINE} />
      <path
        pathLength={1}
        className={`${draw} motion-safe:[animation-delay:120ms]`}
        d="M7 10l3.6-6.3c.3-.5.8-.7 1.4-.7 1 0 1.8.9 1.6 1.9L13 9.5h5.3c1.2 0 2.1 1.1 1.9 2.3l-1.2 6c-.2 1-1 1.7-2 1.7H7"
        {...LINE}
      />
    </svg>
  );
}

function CheckCircle() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400">
      <circle pathLength={1} cx="12" cy="12" r="9" transform="rotate(-90 12 12)" className={DRAW} {...LINE} />
      <path pathLength={1} d="M8 12.4l2.7 2.7 5.3-5.6" className={`${DRAW} motion-safe:[animation-delay:350ms]`} {...LINE} />
    </svg>
  );
}

function read(raw: string | null): Saved | null {
  if (raw === "good" || raw === "bad") return { opinion: raw, reasons: [] };
  try {
    const data = JSON.parse(raw ?? "");
    if (data?.opinion === "good" || data?.opinion === "bad")
      return {
        opinion: data.opinion,
        reasons: Array.isArray(data.reasons) ? data.reasons.filter((r: unknown) => REASONS.includes(r as string)) : [],
      };
  } catch {}
  return null;
}

export function Feedback({ path }: { path: string }) {
  const key = `feedback:${path}`;
  const [saved, setSaved] = useState<Saved | null>(null);
  const [touched, setTouched] = useState(false);
  const opinion = saved?.opinion ?? null;

  useEffect(() => setSaved(read(localStorage.getItem(key))), [key]);

  function save(next: Saved | null) {
    if (!next) localStorage.removeItem(key);
    else localStorage.setItem(key, next.reasons.length ? JSON.stringify(next) : next.opinion);
    setTouched(true);
    setSaved(next);
  }

  return (
    <section aria-labelledby="feedback-title" className="not-prose mt-12 rounded-2xl border bg-fd-card p-5 text-fd-card-foreground sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 id="feedback-title" className="text-sm font-semibold">
            Bài viết có hữu ích không?
          </h2>
          <p className="text-sm text-fd-muted-foreground">Phản hồi của bạn giúp chúng tôi hoàn thiện tài liệu.</p>
        </div>
        <div className="flex gap-2">
          {OPTIONS.map(({ value, label, flip, tone }) => {
            const active = opinion === value;
            return (
              <Button
                key={value}
                variant="outline"
                aria-pressed={active}
                onClick={() => save(active ? null : { opinion: value, reasons: [] })}
                className={`group h-9 min-w-24 gap-2 rounded-full px-4 text-fd-muted-foreground transition-[color,background-color,border-color,scale] duration-200 motion-safe:active:scale-95 ${tone}`}
              >
                <span className={flip}>
                  <span
                    key={String(active && touched)}
                    className={`block transition-transform duration-300 group-hover:-rotate-12 ${active && touched ? "motion-safe:animate-[fb-press_0.5s_cubic-bezier(0.34,1.56,0.64,1)]" : ""}`}
                  >
                    <Thumb drawn={active && touched} />
                  </span>
                </span>
                {label}
              </Button>
            );
          })}
        </div>
      </div>

      <div
        aria-live="polite"
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${opinion ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden">
          {opinion && (
            <div key={opinion} className="mt-5 border-t pt-5 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
              {opinion === "good" ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2.5 text-sm">
                    <CheckCircle />
                    <span className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-1 motion-safe:delay-300 motion-safe:fill-mode-both">
                      Cảm ơn bạn đã phản hồi!
                    </span>
                  </p>
                  <Button variant="ghost" size="sm" className="text-fd-muted-foreground" onClick={() => save(null)}>
                    Chọn lại
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Xin lỗi vì bài viết chưa giúp được bạn.</p>
                    <p id="feedback-reasons" className="text-sm text-fd-muted-foreground">
                      Điều gì chưa ổn? Chọn một hoặc nhiều lý do.
                    </p>
                  </div>
                  <ToggleGroup
                    type="multiple"
                    variant="outline"
                    aria-labelledby="feedback-reasons"
                    value={saved?.reasons ?? []}
                    onValueChange={(reasons) => save({ opinion: "bad", reasons })}
                    className="flex-wrap"
                  >
                    {REASONS.map((reason) => (
                      <ToggleGroupItem
                        key={reason}
                        value={reason}
                        className="group gap-1.5 rounded-full px-3.5 text-fd-muted-foreground transition-[color,background-color,border-color,scale] duration-200 hover:text-fd-foreground motion-safe:active:scale-95 data-[state=on]:border-rose-500/50 data-[state=on]:bg-rose-500/10 data-[state=on]:text-rose-700 dark:data-[state=on]:border-rose-400/40 dark:data-[state=on]:bg-rose-400/10 dark:data-[state=on]:text-rose-300"
                      >
                        <svg viewBox="0 0 16 16" aria-hidden className="hidden size-3.5 group-data-[state=on]:block">
                          <path pathLength={1} d="M3.5 8.5l3 3 6-6.5" className={DRAW} {...LINE} strokeWidth={2} />
                        </svg>
                        {reason}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button asChild size="sm" className="group">
                      <a href={links.contact}>
                        Liên hệ hỗ trợ
                        <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-zinc-500" />
                      </a>
                    </Button>
                    <Button variant="ghost" size="sm" className="text-fd-muted-foreground" onClick={() => save(null)}>
                      Huỷ
                    </Button>
                    {saved && saved.reasons.length > 0 && (
                      <span className="ms-auto text-sm text-fd-muted-foreground motion-safe:animate-in motion-safe:fade-in">
                        Đã ghi nhận, cảm ơn bạn!
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
