import localFont from 'next/font/local';
import { Doto, Geist_Mono, Pixelify_Sans } from 'next/font/google';
import './globals.css';
import Sidebar from '../components/Sidebar';
import SearchShortcut from '../components/SearchShortcut';
import SmoothScroll from '../components/SmoothScroll';
import { getPacks, getResources, loadSkills } from '../lib/catalog';

const geist = localFont({
  src: './fonts/Geist.woff2',
  weight: '100 900',
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-geist-mono',
  display: 'swap',
});

const pixelify = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-pixel',
  display: 'swap',
});

const doto = Doto({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-doto',
  display: 'swap',
});

export const metadata = {
  title: 'shanshan / toolkit — Agent Skills',
  description: 'Agent skills I actually use — read the source, check the files, install with one command.',
};

export default function RootLayout({ children }) {
  const counts = {
    skills: loadSkills().length,
    packs: getPacks().length,
    resources: getResources().length,
  };

  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${pixelify.variable} ${doto.variable}`}
    >
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <SmoothScroll />
        <SearchShortcut />
        <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col gap-5 px-4 pb-4 pt-0 sm:px-5 sm:pb-5 lg:flex-row lg:p-5">
          <Sidebar counts={counts} />
          <div className="min-w-0 flex-1 px-1 pt-1 sm:px-3 lg:pt-3">
            <main className="pb-12">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
