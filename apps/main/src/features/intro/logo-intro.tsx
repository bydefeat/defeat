import { LogoIntro as BaseIntro } from "@defeat/ui/components/logo-intro";
import { createContext, type ComponentProps, useContext } from "react";
import { markBoxCss } from "~/features/light-grid/light-grid";

export const IntroContext = createContext({ revealed: true, done: true });
export const useIntro = () => useContext(IntroContext);

export function LogoIntro(props: ComponentProps<typeof BaseIntro>) {
  return <BaseIntro size={markBoxCss} {...props} />;
}
