import type { Ref, SVGProps } from "react";
import { MARK_PATHS } from "~/features/light-grid/light-grid";

export const MARK_VIEWBOX = "0 28.45 499.5 442.85";

export function BrandMark({ ref, ...props }: SVGProps<SVGSVGElement> & { ref?: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox={MARK_VIEWBOX} fill="currentColor" aria-hidden {...props}>
      {MARK_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
