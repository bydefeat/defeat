import type { FlagComponent } from "country-flag-icons/react/3x2";

export function Flag({ of: Svg, className = "size-5" }: { of: FlagComponent; className?: string }) {
  return (
    <span className={`relative inline-flex shrink-0 overflow-hidden rounded-full ring-1 ring-white/15 ${className}`}>
      <Svg aria-hidden preserveAspectRatio="xMidYMid slice" className="size-full!" />
    </span>
  );
}
