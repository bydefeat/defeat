import { ImageZoom } from "fumadocs-ui/components/image-zoom";
import { File, Files, Folder } from "fumadocs-ui/components/files";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";
import { techTone } from "~/lib/tone";

function Tech({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <span className="whitespace-nowrap">
      {icon.split(" ").map((i) => (
        <img
          key={i}
          src={`/tech/${i.includes(".") ? i : `${i}.svg`}`}
          alt=""
          width={18}
          height={18}
          className={`not-prose m-0 me-1.5 inline-block size-[1.1em] align-[-0.2em] object-contain ${techTone(i)}`}
        />
      ))}
      {children}
    </span>
  );
}

export function useMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    img: ImageZoom,
    File,
    Files,
    Folder,
    Step,
    Steps,
    Tab,
    Tabs,
    Tech,
    ...components,
  } satisfies MDXComponents;
}

declare global {
  type MDXProvidedComponents = ReturnType<typeof useMDXComponents>;
}
