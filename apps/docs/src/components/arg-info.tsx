import { Fragment, type ReactNode } from "react";
import { T, type Fn } from "~/lib/reference";

export function Text({ children }: { children?: string }) {
  if (!children) return null;
  return children
    .split(/(`[^`]+`)/)
    .map((part, i) => (i % 2 ? <code key={i}>{part.slice(1, -1)}</code> : <Fragment key={i}>{part}</Fragment>));
}

export function Badge({ tone = "muted", children }: { tone?: "muted" | "red" | "amber" | "brand"; children: ReactNode }) {
  const tones = {
    muted: "bg-fd-muted text-fd-muted-foreground",
    red: "bg-red-500/10 text-red-600 dark:text-red-400",
    amber: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    brand: "bg-fd-primary/10 text-fd-primary",
  };
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function ArgInfo({ arg: a }: { arg: Fn["args"][number] }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">
          {a.rest && "..."}
          {a.name}
        </span>
        <code className="rounded-md border bg-fd-muted px-1.5 py-0.5 text-xs font-semibold">{a.enum ?? T.kinds[a.kind] ?? a.kind}</code>
        <Badge tone={a.optional ? "muted" : "red"}>{a.optional ? T.optional : T.required}</Badge>
        {a.rest && <Badge>{T.rest}</Badge>}
      </div>
      {a.description && (
        <p className="text-fd-muted-foreground [&_code]:rounded [&_code]:bg-fd-muted [&_code]:px-1 [&_code]:text-fd-foreground">
          <Text>{a.description}</Text>
        </p>
      )}
      {a.values && (
        <div className="flex flex-wrap items-center gap-1 border-t pt-2.5 text-xs text-fd-muted-foreground">
          <span>{T.oneOf}:</span>
          {a.values.slice(0, 12).map((v) => (
            <code key={v} className="rounded bg-fd-muted px-1 text-fd-foreground">
              {v}
            </code>
          ))}
          {a.values.length > 12 && <span>…</span>}
        </div>
      )}
    </>
  );
}
