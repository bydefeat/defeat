import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "butt", strokeLinejoin: "miter" } as const;

function Svg({ children, ...props }: P) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden {...props}>
      {children}
    </svg>
  );
}

export function MenuIcon(props: P) {
  return (
    <Svg fill="currentColor" {...props}>
      <path d="M4.6 7h16.6l-1.2 2H3.4z" />
      <path d="M10.6 15h10.6l-1.2 2H9.4z" />
    </Svg>
  );
}

export function CloseIcon(props: P) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" {...STROKE} strokeWidth={2} />
    </Svg>
  );
}

export function ChevronIcon(props: P) {
  return (
    <Svg {...props}>
      <path d="M6 9.5l6 6 6-6" {...STROKE} strokeWidth={2} />
    </Svg>
  );
}

export function ArrowIcon(props: P) {
  return (
    <Svg {...props}>
      <path d="M6.5 17.5 17 7M8.5 6.5H17.5v9" {...STROKE} strokeWidth={2} />
    </Svg>
  );
}

export function MailIcon(props: P) {
  return (
    <Svg {...props}>
      <path d="M3.5 6h17v12.5h-17z" {...STROKE} />
      <path d="M3.5 6.5l8.5 7 8.5-7" {...STROKE} />
    </Svg>
  );
}

export function PhoneIcon(props: P) {
  return (
    <Svg {...props}>
      <path
        d="M5 4h4l1.8 4.6-2.6 1.7a10 10 0 0 0 5.5 5.5l1.7-2.6L20 15v4a1.5 1.5 0 0 1-1.6 1.5C10.9 20 4 13.1 3.5 5.6A1.5 1.5 0 0 1 5 4z"
        {...STROKE}
      />
    </Svg>
  );
}

export function ZaloIcon(props: P) {
  return (
    <Svg {...props}>
      <path
        d="M12 3.5c5 0 8.5 3.3 8.5 7.6s-3.5 7.6-8.5 7.6c-1 0-2-.1-2.9-.4L4.5 20l1-3.6c-1.3-1.4-2-3.2-2-5.3C3.5 6.8 7 3.5 12 3.5z"
        {...STROKE}
      />
      <path d="M8.6 8.8h5.6l-5.6 5.4h6" {...STROKE} />
    </Svg>
  );
}

export function TelegramIcon(props: P) {
  return (
    <Svg fill="currentColor" {...props}>
      <path d="M21.2 3.6 2.8 10.8c-.9.4-.9 1.1 0 1.4l4.6 1.5 1.8 5.6c.2.7.9.8 1.4.3l2.6-2.4 4.7 3.5c.7.5 1.4.2 1.6-.7l3-14.6c.3-1.3-.4-1.9-1.3-1.8zM9.6 13.3l8-5.5c.4-.3.7.1.4.4l-6.6 6.1-.3 3.1z" />
    </Svg>
  );
}

export function GithubIcon(props: P) {
  return (
    <Svg fill="currentColor" {...props}>
      <path d="M12 2.8a9.4 9.4 0 0 0-3 18.3c.5.1.6-.2.6-.5v-1.7c-2.6.6-3.2-1.2-3.2-1.2-.4-1.1-1-1.4-1-1.4-.9-.6 0-.6 0-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.4-1.1.6-1.3-2.1-.2-4.3-1-4.3-4.6 0-1 .4-1.9 1-2.5-.1-.3-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a9 9 0 0 1 4.7 0c1.8-1.3 2.6-1 2.6-1 .5 1.3.2 2.2.1 2.5.6.6 1 1.5 1 2.5 0 3.6-2.2 4.4-4.3 4.6.3.3.7.9.7 1.8v2.6c0 .3.2.6.7.5A9.4 9.4 0 0 0 12 2.8z" />
    </Svg>
  );
}

export function ChannelIcon(props: P) {
  return (
    <Svg {...props}>
      <path d="M3.5 9.5h4l9-5v15l-9-5h-4z" {...STROKE} />
      <path d="M7.5 14.5 9 20h2.5l-1.2-5" {...STROKE} />
      <path d="M19.5 9.5v5" {...STROKE} />
    </Svg>
  );
}
