import { Button } from "@defeat/ui/components/button";
import { ToggleGroup, ToggleGroupItem } from "@defeat/ui/components/toggle-group";
import { CircleCheck, LifeBuoy, MessageCircleQuestion, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { useEffect, useState } from "react";
import { links } from "~/config/site";

type Opinion = "good" | "bad";
type Saved = { opinion: Opinion; reasons: string[] };

const REASONS = ["Thiếu bước", "Sai thông tin", "Khó hiểu", "Khác"];

const OPTIONS = [
  {
    value: "good",
    Icon: ThumbsUp,
    label: "Có",
    tone: "aria-pressed:border-green-500/40 aria-pressed:bg-green-500/10 aria-pressed:text-green-700 dark:aria-pressed:border-green-400/30 dark:aria-pressed:bg-green-400/10 dark:aria-pressed:text-green-400",
    ripple: "bg-green-500/25",
    spin: "motion-safe:-spin-in-12",
  },
  {
    value: "bad",
    Icon: ThumbsDown,
    label: "Không",
    tone: "aria-pressed:border-red-500/40 aria-pressed:bg-red-500/10 aria-pressed:text-red-700 dark:aria-pressed:border-red-400/30 dark:aria-pressed:bg-red-400/10 dark:aria-pressed:text-red-400",
    ripple: "bg-red-500/25",
    spin: "motion-safe:spin-in-12",
  },
] as const;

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
  const opinion = saved?.opinion ?? null;

  useEffect(() => setSaved(read(localStorage.getItem(key))), [key]);

  function save(next: Saved | null) {
    if (!next) localStorage.removeItem(key);
    else localStorage.setItem(key, next.reasons.length ? JSON.stringify(next) : next.opinion);
    setSaved(next);
  }

  return (
    <section aria-labelledby="feedback-title" className="not-prose mt-12 rounded-2xl border bg-fd-card p-5 text-fd-card-foreground sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border bg-fd-background text-fd-muted-foreground">
            <MessageCircleQuestion className="size-4.5" />
          </span>
          <div className="space-y-0.5">
            <h2 id="feedback-title" className="text-sm font-semibold">
              Bài viết có hữu ích không?
            </h2>
            <p className="text-sm text-fd-muted-foreground">Phản hồi của bạn giúp chúng tôi hoàn thiện tài liệu.</p>
          </div>
        </div>
        <div className="flex gap-2 ps-12 sm:ps-0">
          {OPTIONS.map(({ value, Icon, label, tone, ripple, spin }) => {
            const active = opinion === value;
            return (
              <Button
                key={value}
                variant="outline"
                aria-pressed={active}
                onClick={() => save(active ? null : { opinion: value, reasons: [] })}
                className={`relative h-9 min-w-24 gap-2 rounded-full px-4 transition-[color,background-color,border-color,transform] duration-200 motion-safe:active:scale-95 ${tone}`}
              >
                {active && (
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute inset-0 rounded-full motion-safe:animate-out motion-safe:zoom-out-150 motion-safe:fade-out motion-safe:duration-700 motion-safe:fill-mode-forwards motion-reduce:hidden ${ripple}`}
                  />
                )}
                <Icon
                  key={String(active)}
                  className={
                    active
                      ? `size-4 fill-current/20 motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-500 motion-safe:ease-out ${spin}`
                      : "size-4"
                  }
                />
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
            <div
              key={opinion}
              className="mt-5 border-t pt-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300"
            >
              {opinion === "good" ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2 text-sm">
                    <CircleCheck className="size-4 text-green-600 motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:delay-150 motion-safe:fill-mode-both dark:text-green-400" />
                    Cảm ơn bạn đã phản hồi!
                  </p>
                  <Button variant="ghost" size="sm" className="text-fd-muted-foreground" onClick={() => save(null)}>
                    <RotateCcw />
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
                        className="rounded-full px-3.5 text-fd-muted-foreground transition-[color,background-color,border-color,transform] duration-200 motion-safe:active:scale-95 data-[state=on]:border-red-500/40 data-[state=on]:bg-red-500/10 data-[state=on]:text-red-700 dark:data-[state=on]:border-red-400/30 dark:data-[state=on]:bg-red-400/10 dark:data-[state=on]:text-red-400"
                      >
                        {reason}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  {saved && saved.reasons.length > 0 && (
                    <p className="text-sm text-fd-muted-foreground motion-safe:animate-in motion-safe:fade-in">Đã ghi nhận, cảm ơn bạn!</p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <Button asChild size="sm">
                      <a href={links.contact}>
                        <LifeBuoy />
                        Liên hệ hỗ trợ
                      </a>
                    </Button>
                    <Button variant="ghost" size="sm" className="text-fd-muted-foreground" onClick={() => save(null)}>
                      <RotateCcw />
                      Huỷ
                    </Button>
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
