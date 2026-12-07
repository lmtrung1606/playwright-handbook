import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Playwright Handbook — Sổ Tay Lý Thuyết & Ôn Tập Phỏng Vấn',
  description: 'Cẩm nang lý thuyết Playwright chuyên sâu, luyện phản xạ phỏng vấn và theo dõi tiến độ QA Automation',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('autobase_hub_theme')||'light';var c=t==='dark'?'#242526':'#ffffff';document.documentElement.setAttribute('data-theme',t);document.documentElement.style.colorScheme=t;document.documentElement.style.backgroundColor=c;var m=document.getElementById('app-theme-color');if(m)m.setAttribute('content',c);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnam.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta id="app-theme-color" name="theme-color" content="#ffffff" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-white font-sans text-[16px] leading-[1.8] text-[#1c1e21] antialiased dark:bg-[#1b1b1d] dark:text-[#f5f6f7]">
        {children}
      </body>
    </html>
  );
}
