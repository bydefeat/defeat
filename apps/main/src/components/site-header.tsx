import type { Ref } from "react";
import { Link } from "react-router";
import { BrandMark, BrandWordmark } from "~/components/brand-mark";

export function SiteHeader({ logoRef, ready = true }: { logoRef?: Ref<SVGSVGElement>; ready?: boolean }) {
  return (
    <header className="fixed inset-x-0 top-0 z-20">
      <div className="mx-auto flex h-16 max-w-7xl items-center px-5 sm:px-8">
        <Link to="/" aria-label="DEFEAT" className="flex items-center gap-3 rounded-sm">
          <BrandMark ref={logoRef} className={`h-8 w-auto ${ready ? "" : "invisible"}`} />
          <BrandWordmark shown={ready} className="h-8 w-auto" />
        </Link>
      </div>
    </header>
  );
}
