import Link from 'next/link';
import './globals.css';
import ThemeToggle from '../components/ThemeToggle';
import SearchShortcut from '../components/SearchShortcut';

export const metadata = {
  title: 'shanshan-3 — Agent Skills',
  description: 'Curated Agent Skills showcase and catalog.',
};

const themeInit = `try{var t=localStorage.getItem('theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-zinc-50 font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <SearchShortcut />
        <header className="border-b border-zinc-200 dark:border-zinc-900">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Link href="/" prefetch={false} className="font-mono text-sm font-semibold tracking-tight">
              shanshan-3 <span className="font-normal text-zinc-500 dark:text-zinc-500">/ agent-skills</span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link href="/packs" prefetch={false} className="font-mono text-[12px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">Packs</Link>
              <Link href="/topic" prefetch={false} className="font-mono text-[12px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">Topics</Link>
              <Link href="/resources" prefetch={false} className="font-mono text-[12px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">Resources</Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
      </body>
    </html>
  );
}
