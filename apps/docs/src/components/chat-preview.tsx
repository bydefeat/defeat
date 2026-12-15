import { BrandMark } from "@defeat/ui/components/brand";
import { useState, type ReactNode } from "react";
import type { ChatExample } from "~/lib/reference";

type Labels = { user: string; bot: string; app: string; today: string; viewCode: string };

function Message({ avatar, name, badge, time, text }: { avatar: ReactNode; name: string; badge?: string; time: string; text: string }) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 size-10 shrink-0 overflow-hidden rounded-full">{avatar}</div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-semibold">{name}</span>
          {badge && (
            <span className="rounded bg-indigo-500 px-1 py-px text-[0.625rem] leading-tight font-semibold text-white">✓ {badge}</span>
          )}
          <span className="text-xs text-fd-muted-foreground">{time}</span>
        </div>
        <p className="break-words whitespace-pre-line">{text}</p>
      </div>
    </div>
  );
}

export function ChatPreview({ example, labels, code }: { example: ChatExample; labels: Labels; code: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border bg-fd-card">
      <div className="flex flex-col gap-4 px-6 py-6 text-sm sm:px-8">
        <Message
          avatar={
            <div className="grid size-full place-items-center bg-fd-muted text-base font-semibold text-fd-muted-foreground">
              {labels.user[0]}
            </div>
          }
          name={labels.user}
          time={labels.today}
          text={example.input}
        />
        <Message
          avatar={
            <div className="grid size-full place-items-center bg-fd-foreground text-fd-background">
              <BrandMark className="h-4 w-auto" />
            </div>
          }
          name={labels.bot}
          badge={labels.app}
          time={labels.today}
          text={example.output}
        />
      </div>
      <div
        className={`relative border-t [&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-0 ${open ? "" : "max-h-28 overflow-hidden"}`}
      >
        {code}
        {!open && (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-b from-fd-card/40 to-fd-card">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg border bg-fd-background px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-fd-accent"
            >
              {labels.viewCode}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
