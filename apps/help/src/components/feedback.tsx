import { Button } from "@defeat/ui/components/button";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useEffect, useState } from "react";
import { links } from "~/config/site";

type Opinion = "good" | "bad";

export function Feedback({ path }: { path: string }) {
  const key = `feedback:${path}`;
  const [opinion, setOpinion] = useState<Opinion | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(key);
    setOpinion(saved === "good" || saved === "bad" ? saved : null);
  }, [key]);

  function choose(value: Opinion) {
    localStorage.setItem(key, value);
    setOpinion(value);
  }

  return (
    <div className="not-prose mt-12 border-y py-3">
      <div className="flex flex-row flex-wrap items-center gap-2">
        <p className="pe-2 text-sm font-medium">Bài viết có hữu ích không?</p>
        {(
          [
            ["good", ThumbsUp, "Có"],
            ["bad", ThumbsDown, "Không"],
          ] as const
        ).map(([value, Icon, label]) => (
          <Button
            key={value}
            variant="outline"
            size="sm"
            disabled={opinion !== null}
            aria-pressed={opinion === value}
            onClick={() => choose(value)}
            className="rounded-full aria-pressed:bg-fd-accent aria-pressed:text-fd-accent-foreground disabled:opacity-100"
          >
            <Icon className="size-4" />
            {label}
          </Button>
        ))}
      </div>
      {opinion && (
        <div className="mt-3 flex flex-col items-center gap-3 rounded-xl bg-fd-card px-3 py-6 text-center text-sm text-fd-muted-foreground">
          <p>{opinion === "good" ? "Cảm ơn bạn đã phản hồi!" : "Xin lỗi vì bài viết chưa giúp được bạn."}</p>
          <div className="flex flex-row items-center gap-2">
            {opinion === "bad" && (
              <Button asChild size="sm">
                <a href={links.contact}>Liên hệ hỗ trợ</a>
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                localStorage.removeItem(key);
                setOpinion(null);
              }}
            >
              Chọn lại
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
