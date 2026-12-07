import type { SVGProps } from "react";

export function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="45 274 3998 3549" fill="currentColor" aria-hidden {...props}>
      <path d="M1890 277H2276A1763 1770.5 0 0 1 2276 3818H321.5A276.5 276.5 0 0 1 321.5 3265H2276A1156 1217.5 0 0 0 2276 830H1890A276.5 276.5 0 0 1 1890 277Z" />
      <rect x="1132" y="1274" width="1461" height="553" rx="276.5" />
      <rect x="602" y="2268" width="1991" height="553" rx="276.5" />
    </svg>
  );
}

const icon = (d: string) => (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    {...props}
  >
    <path d={d} />
  </svg>
);

export const SearchIcon = icon("m21 21-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z");
export const MenuIcon = icon("M4 7h16M4 12h16M4 17h16");
export const CloseIcon = icon("M6 6l12 12M18 6 6 18");
export const ArrowIcon = icon("M5 12h14m-6-6 6 6-6 6");
export const ChevronIcon = icon("m9 6 6 6-6 6");
export const ThumbIcon = icon("M7 10v11M15 5.9 14 10h5.8a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 18.5 21H7V10l4-8a3 3 0 0 1 4 3.9Z");
export const ChevronsIcon = icon("m7 15 5 5 5-5M7 9l5-5 5 5");
export const PanelIcon = icon("M9 4v16M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z");
export const ListIcon = icon("M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01");
export const ExternalIcon = icon("M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5");
