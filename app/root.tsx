import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useNavigate } from 'react-router';
import '@fontsource-variable/archivo/wdth.css';
import './app.css';
import { Header } from './components/Header';
import { Scene } from './components/Scene';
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
      const leave = () => {
        busy.current = false;
        root.classList.remove('tx-in');
        root.classList.add('tx-out');
        setTimeout(() => navigate(to), 560);
      };
      const l = lenis.current;
      if (l && scrollY > 4) {
        busy.current = true;
        l.scrollTo(0, { duration: Math.min(1.1, 0.45 + scrollY / 5000), easing: (k: number) => 1 - (1 - k) ** 3, lock: true, force: true, onComplete: leave });
      } else leave();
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
      txTimer.current = window.setTimeout(() => root.classList.remove('tx-in'), 1150);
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
      <Scene />
      <Header lang={lang} />
      <div data-page>
        <Outlet />
      </div>
    </>
  );
}
