import { lazy, Suspense, useState, type ComponentProps, type ComponentType } from "react";
import { Link } from "react-router";

export function IntentLink({ href = "", ...props }: ComponentProps<"a">) {
  return <Link to={href} {...props} prefetch="intent" />;
}

export function lazySearch<P extends { open: boolean }>(load: () => Promise<{ default: ComponentType<P> }>) {
  const Dialog = lazy(load);
  return function LazySearch(props: P) {
    const [opened, setOpened] = useState(false);
    if (props.open && !opened) setOpened(true);
    if (!opened) return null;
    return (
      <Suspense>
        <Dialog {...props} />
      </Suspense>
    );
  };
}
