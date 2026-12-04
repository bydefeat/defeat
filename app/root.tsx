import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useNavigate } from 'react-router';
import '@fontsource-variable/archivo/wdth.css';
import './app.css';
import { BlackHole } from './components/BlackHole';
import { Intro } from './components/Intro';
import { Header } from './components/Header';
import { Toaster } from './components/Toast';
import { useLang } from './i18n';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#e72023" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var d=document.documentElement,t=localStorage.getItem('theme');if(t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches)d.classList.add('dark');if(localStorage.getItem('lang')==='en')d.lang='en'}catch(e){}",
          }}
        />
        <link rel="icon" type="image/svg+xml" href="/defeat-logo.svg" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

const GLYPHS = '#%&*+=<>/\[]{}?!01ABCDEF';
let stopDecode = () => {};

function decode() {
  stopDecode();
  const nodes: { n: Text; text: string }[] = [];
  document.querySelectorAll<HTMLElement>('[data-page] h1, [data-page] h2, [data-page] h3').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode as Text;
      if (n.nodeValue?.trim() && !n.parentElement?.closest('[aria-hidden="true"], .sr-only, [data-scramble]')) nodes.push({ n, text: n.nodeValue });
    }
  });
  if (!nodes.length) return;
  const start = performance.now();
  const DUR = 520;
  let raf = 0;
  const frame = (now: number) => {
    const k = Math.min(1, (now - start) / DUR);
    for (const { n, text } of nodes) {
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        out += c === ' ' || i / text.length < k * 1.15 - 0.1 ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      n.nodeValue = out;
    }
    if (k < 1) raf = requestAnimationFrame(frame);
    else stopDecode = () => {};
  };
  stopDecode = () => {
    cancelAnimationFrame(raf);
    for (const { n, text } of nodes) n.nodeValue = text;
    stopDecode = () => {};
  };
  raf = requestAnimationFrame(frame);
}

export default function App() {
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const lenis = useRef<Lenis | null>(null);
  const first = useRef(true);
  const busy = useRef(false);
  const txTimer = useRef(0);
  const lang = useLang();

  useEffect(() => {
    lenis.current = new Lenis({ autoRaf: true, autoToggle: true, allowNestedScroll: true, respectReducedMotion: true, anchors: { offset: -96 } });
    return () => lenis.current?.destroy();
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest('a');
      if (!a || a.target || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
      e.preventDefault();
      const to = url.pathname + url.search + url.hash;
      const root = document.documentElement;
      if (url.pathname === location.pathname || matchMedia('(prefers-reduced-motion: reduce)').matches) return navigate(to);
      if (root.classList.contains('tx-out') || busy.current) return;
      const l = lenis.current;
      const dur = scrollY > 4 && l ? Math.min(0.45, 0.2 + scrollY / 12000) : 0;
      busy.current = true;
      root.classList.remove('tx-in');
      root.classList.add('tx-out');
      if (dur) l!.scrollTo(0, { duration: dur, easing: (k: number) => 1 - (1 - k) ** 3, lock: true, force: true });
      setTimeout(() => {
        busy.current = false;
        navigate(to);
      }, Math.max(400, dur * 1000));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains('tx-out') || !first.current) {
      root.classList.remove('tx-out');
      root.classList.add('tx-in');
      clearTimeout(txTimer.current);
      txTimer.current = window.setTimeout(() => root.classList.remove('tx-in'), 700);
      requestAnimationFrame(() => decode());
    }
    first.current = false;
    const l = lenis.current;
    if (!l) return;
    l.resize();
    if (hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) l.scrollTo(el, { offset: -96, immediate: true });
      });
    } else l.scrollTo(0, { immediate: true });
  }, [pathname, hash]);

  return (
    <>
      <Intro onReveal={decode} />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-svh overflow-hidden">
        <BlackHole />
      </div>
      <Header lang={lang} />
      <div data-page className="relative">
        <Outlet />
      </div>
      <Toaster />
    </>
  );
}
