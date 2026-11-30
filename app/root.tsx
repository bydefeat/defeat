import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import '@fontsource-variable/archivo/wdth.css'; // có cả trục độ đậm lẫn độ rộng
import './app.css';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#e72023" />
        {/* Trước khi vẽ trang: gắn .dark (chưa chọn thì theo hệ điều hành) và <html lang> theo ngôn ngữ đã lưu */}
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
  // Cuộn mượt toàn trang. autoToggle: trang bị khoá cuộn (overflow: hidden, vd. lúc mở menu mobile) thì Lenis tự dừng.
  // allowNestedScroll: vùng cuộn bên trong (menu mobile) vẫn cuộn bình thường.
  // anchors: link "#..." cuộn mượt, chừa chỗ cho header cố định.
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, autoToggle: true, allowNestedScroll: true, respectReducedMotion: true, anchors: { offset: -96 } });
    return () => lenis.destroy();
  }, []);
  return <Outlet />;
}
