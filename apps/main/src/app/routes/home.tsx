import { useRef, useState } from "react";
import { SiteHeader } from "~/components/site-header";
import { pageMeta } from "~/config/site";
import { LogoIntro } from "~/features/intro/logo-intro";
import { ServiceOrbit } from "~/features/service-orbit/service-orbit";
import { LightGrid } from "~/features/light-grid/light-grid";

export const meta = () => pageMeta();

export default function Home() {
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);
  const logoRef = useRef<SVGSVGElement>(null);

  return (
    <>
      <LightGrid running={revealed} mark={false} />
      <ServiceOrbit ready={done} />
      <SiteHeader logoRef={logoRef} ready={done} />
      {!done && <LogoIntro target={logoRef} onReveal={() => setRevealed(true)} onDone={() => setDone(true)} />}
    </>
  );
}
