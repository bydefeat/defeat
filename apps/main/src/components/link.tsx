import type { ComponentProps } from "react";
import { Link as RouterLink } from "react-router";

export function Link(props: ComponentProps<typeof RouterLink>) {
  return <RouterLink viewTransition {...props} />;
}
