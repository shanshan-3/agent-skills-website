'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

function isActive(pathname, href) {
  if (href === '/') return pathname === '/' || pathname.startsWith('/skills/');
  if (href === '/packs') return pathname === '/packs' || pathname.startsWith('/p/');
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandWordmark({ className = '' }) {
  return (
    <Link
      href="/"
      prefetch={false}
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

export default function Sidebar({ counts }) {
  const pathname = usePathname() || '/';

  const navItems = [
    { href: '/', label: 'Catalog', count: counts.skills },
    { href: '/packs', label: 'Packs', count: counts.packs },
    { href: '/resources', label: 'Resources', count: counts.resources },
  ];

  return (
    <>
      {/* Mobile top bar */}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#222226] bg-[#09090b] px-4 py-3 text-zinc-100 lg:hidden">
        <BrandWordmark />
        <nav className="flex flex-wrap items-center gap-2">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={`rounded-md px-2.5 py-1 text-[12px] transition-colors ${
                  active ? 'bg-[#1c1c21] text-[#fafafa]' : 'text-[#a1a1aa] hover:text-[#fafafa]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Desktop Lighter persistent black rail */}
      <aside className="sticky top-5 hidden h-[calc(100vh-2.5rem)] w-[232px] shrink-0 flex-col justify-between rounded-[14px] border border-hairline bg-[#09090b] px-5 py-7 text-[#fafafa] lg:flex">
        <div className="space-y-5">
          <BrandWordmark className="w-full justify-center border-b border-[#222226] pb-4" />

          <nav aria-label="Primary navigation" className="space-y-1.5">
            <p className="pb-0.5 text-[10px] uppercase tracking-[1px] text-[#71717a]">Menu</p>
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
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
        </div>

        <a
          href="https://shanshan.dev"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between border-t border-[#222226] px-1.5 pt-3.5 text-[13px] text-[#a1a1aa] transition-colors hover:text-[#fafafa]"
        >
          <span>shanshan.dev</span>
          <span aria-hidden="true" className="text-[#71717a]">↗</span>
        </a>
      </aside>
    </>
  );
}
