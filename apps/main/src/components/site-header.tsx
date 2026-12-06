import type { Ref } from "react";
import { Link } from "react-router";
import { BrandMark } from "~/components/brand-mark";

export function SiteHeader({ logoRef, ready = true }: { logoRef?: Ref<SVGSVGElement>; ready?: boolean }) {
  return (
    <header className="fixed inset-x-0 top-0 z-20">
      <div className="flex h-16 items-center px-5 sm:px-8">
        <Link to="/" aria-label="DEFEAT" className="flex items-center gap-2.5 rounded-sm">
          <BrandMark ref={logoRef} className={`h-6 w-auto ${ready ? "" : "invisible"}`} />
          <span
            className={`text-[15px] font-semibold tracking-tight transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
          >
            DEFEAT
          </span>
        </Link>
      </div>
    </header>
  );
}
