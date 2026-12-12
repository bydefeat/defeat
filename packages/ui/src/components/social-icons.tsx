import { useId, type ReactNode, type SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

function Glyph({ children, ...props }: Omit<Props, "children"> & { children: (fill: string) => ReactNode }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" />
          <stop offset="100%" stopColor="currentColor" stopOpacity={0.45} />
        </linearGradient>
      </defs>
      {children(`url(#${id})`)}
    </svg>
  );
}

export function ZaloGlyph(props: Props) {
  return (
    <Glyph {...props}>
      {(fill) => (
        <>
          <path
            fill={fill}
            fillRule="evenodd"
            d="M8 3.5h8a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5h-5.2l-3.6 2.4c-.5.3-1.1 0-1.1-.6v-2.2A5 5 0 0 1 3 13.5v-5a5 5 0 0 1 5-5Zm0 1.6a3.4 3.4 0 0 0-3.4 3.4v5a3.4 3.4 0 0 0 3.1 3.4l.6.1v1.7l2.4-1.6.4-.2H16a3.4 3.4 0 0 0 3.4-3.4v-5A3.4 3.4 0 0 0 16 5.1H8Z"
          />
          <path fill={fill} d="M8.6 8H15v1.3l-4.2 4.4H15V15H8.4v-1.3l4.2-4.4H8.6V8Z" />
        </>
      )}
    </Glyph>
  );
}

export function TelegramGlyph(props: Props) {
  return (
    <Glyph {...props}>
      {(fill) => (
        <path
          fill={fill}
          fillRule="evenodd"
          d="M20.7 3.9c.9-.3 1.6.3 1.4 1.5l-3 14.6c-.2 1-.9 1.3-1.7.8l-4.9-3.6-2.3 2.3c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.4-.1-.5-.6-.2l-11 6.9-4.7-1.5c-1-.3-1-1 .2-1.5L20.7 3.9Z"
        />
      )}
    </Glyph>
  );
}

export function ChannelGlyph(props: Props) {
  return (
    <Glyph {...props}>
      {(fill) => (
        <>
          <path
            fill={fill}
            d="M3.5 9.6A1.6 1.6 0 0 1 5.1 8h2.8l8.4-4.2c.8-.4 1.7.2 1.7 1.1v14.2c0 .9-.9 1.5-1.7 1.1L7.9 16H5.1a1.6 1.6 0 0 1-1.6-1.6V9.6Z"
          />
          <path fill={fill} d="M8.3 16.8h2.4l.9 3.2a.8.8 0 0 1-.8 1H9.5a.8.8 0 0 1-.8-.6l-.4-3.6Z" />
          <path fill={fill} d="M19.4 9.6h.9c.7 0 1.2.5 1.2 1.2v2.4c0 .7-.5 1.2-1.2 1.2h-.9V9.6Z" />
        </>
      )}
    </Glyph>
  );
}

export function GithubGlyph(props: Props) {
  return (
    <Glyph {...props}>
      {(fill) => (
        <>
          <path
            fill={fill}
            fillRule="evenodd"
            d="M5.9 3.8c1.3 0 2.7.9 3.5 1.7a10.3 10.3 0 0 1 5.2 0c.8-.8 2.2-1.7 3.5-1.7.5 1.3.6 2.9.2 4.1A6.6 6.6 0 0 1 20.3 13c0 4.6-3.7 7-8.3 7s-8.3-2.4-8.3-7c0-1.9.7-3.6 2-4.9-.4-1.3-.3-2.9.2-4.3Zm2.2 7.9A2.4 2.4 0 0 0 5.7 14v.3c0 2 2.8 3.4 6.3 3.4s6.3-1.4 6.3-3.4V14a2.4 2.4 0 0 0-2.4-2.3H8.1Z"
          />
          <ellipse cx="9.4" cy="14.4" rx="1" ry="1.3" fill={fill} />
          <ellipse cx="14.6" cy="14.4" rx="1" ry="1.3" fill={fill} />
        </>
      )}
    </Glyph>
  );
}
