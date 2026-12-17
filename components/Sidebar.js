'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

function isActive(pathname, href) {
  if (href === '/') return pathname === '/' || pathname.startsWith('/skills/');
  if (href === '/packs') return pathname === '/packs' || pathname.startsWith('/p/');
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandWordmark({ className = '', onClick }) {
  return (
    <Link
      href="/"
      prefetch={false}
      onClick={onClick}
      aria-label="shanshan toolkit home"
      className={`flex items-center gap-[5px] ${className}`}
    >
      <span className="font-pixel text-[19.5px] font-bold leading-[24px] tracking-[-0.2925px] text-[#fafafa]">
        shanshan
      </span>
      <img
        src="/skills/images/pixel-slash.svg"
        alt=""
        width={10}
        height={24}
        className="h-[24px] w-[10px] shrink-0"
      />
      <span
        className="font-doto text-[18px] font-bold leading-[24px] tracking-[-0.36px] text-[#d4d4d8]"
        style={{ fontVariationSettings: '"ROND" 0' }}
      >
        toolkit
      </span>
    </Link>
  );
}

function SidebarContent({ pathname, navItems, onNavigate }) {
  return (
    <>
      <nav aria-label="Primary navigation" className="space-y-1.5">
        <p className="pb-0.5 text-[10px] uppercase tracking-[1px] text-[#71717a]">Menu</p>
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              onClick={onNavigate}
              className={`flex items-center justify-between rounded-[8px] border px-3 py-2.5 text-[13px] transition-colors ${
                active
                  ? 'border-[#2e2e35] bg-[#1c1c21] text-[#fafafa]'
                  : 'border-transparent text-[#a1a1aa] hover:bg-zinc-900/80 hover:text-[#fafafa]'
              }`}
            >
              <span>{item.label}</span>
              <span
                className={`rounded-full px-[7px] py-[2px] text-[10px] tabular-nums tracking-[1px] ${
                  active ? 'bg-[#fafafa] text-[#09090b]' : 'text-[#71717a]'
                }`}
              >
                {String(item.count).padStart(2, '0')}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2">
        <p className="text-[10px] uppercase tracking-[1px] text-[#71717a]">Discovery</p>
        <div className="space-y-1">
          <a
            href="https://github.com/shanshan-3/shanshan-toolkit"
            target="_blank"
            rel="noreferrer"
            className="block rounded-lg px-3 py-1.5 text-[13px] text-[#a1a1aa] transition-colors hover:text-[#fafafa]"
          >
            GitHub Repo ↗
          </a>
          <a
            href="https://agentskills.io"
            target="_blank"
            rel="noreferrer"
            className="block rounded-lg px-3 py-1.5 text-[13px] text-[#a1a1aa] transition-colors hover:text-[#fafafa]"
          >
            Agent Skills Spec ↗
          </a>
        </div>
      </div>
    </>
  );
}

function SidebarFooter() {
  return (
    <a
      href="https://shanshan.dev"
      target="_blank"
      rel="noreferrer"
      className="flex items-center justify-between border-t border-[#222226] px-1.5 pt-3.5 text-[13px] text-[#a1a1aa] transition-colors hover:text-[#fafafa]"
    >
      <span>shanshan.dev</span>
      <span aria-hidden="true" className="text-[#71717a]">↗</span>
    </a>
  );
}

export default function Sidebar({ counts }) {
  const pathname = usePathname() || '/';
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Catalog', count: counts.skills },
    { href: '/packs', label: 'Packs', count: counts.packs },
    { href: '/resources', label: 'Resources', count: counts.resources },
  ];

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e) {
      if (e.key === 'Escape') setDrawerOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  return (
    <>
      {/* Mobile sticky top bar */}
      <header className="sticky top-0 z-30 -mx-4 mb-1 flex h-14 items-center justify-between border-b border-[#222226] bg-[#09090b]/95 px-4 text-[#fafafa] backdrop-blur-md sm:-mx-5 sm:px-5 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="pressable inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#222226] bg-[#141417] text-[#e4e4e7] transition-colors hover:border-[#2e2e35] hover:bg-[#1c1c21] hover:text-[#fafafa]"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h11" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
          </button>
          <BrandWordmark />
        </div>
      </header>

      {/* Mobile slide-over left sidebar (matches desktop sidebar) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
            className="animate-backdrop-in fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <aside
            id="mobile-nav-drawer"
            className="animate-drawer-in relative z-10 flex h-dvh w-[min(272px,82vw)] flex-col justify-between border-r border-[#222226] bg-[#09090b] px-5 py-6 text-[#fafafa] shadow-2xl"
          >
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#222226] pb-4">
                <BrandWordmark onClick={() => setDrawerOpen(false)} />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors hover:bg-[#1c1c21] hover:text-[#fafafa]"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <SidebarContent
                pathname={pathname}
                navItems={navItems}
                onNavigate={() => setDrawerOpen(false)}
              />
            </div>

            <SidebarFooter />
          </aside>
        </div>
      )}

      {/* Desktop Lighter persistent black rail */}
      <aside className="sticky top-5 hidden h-[calc(100vh-2.5rem)] w-[232px] shrink-0 flex-col justify-between rounded-[14px] border border-hairline bg-[#09090b] px-5 py-7 text-[#fafafa] lg:flex">
        <div className="space-y-5">
          <BrandWordmark className="w-full justify-center border-b border-[#222226] pb-4" />
          <SidebarContent pathname={pathname} navItems={navItems} />
        </div>

        <SidebarFooter />
      </aside>
    </>
  );
}
