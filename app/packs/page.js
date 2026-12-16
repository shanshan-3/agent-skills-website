import Link from 'next/link';
import CopyButton from '../../components/CopyButton';
import { getPacks } from '../../lib/catalog';
import { SITE_URL } from '../../lib/site';

export const metadata = { title: 'Packs — shanshan / toolkit' };

export default function PacksPage() {
  const packs = getPacks();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[30px] font-medium leading-[42px] tracking-[-0.9px] text-ink sm:text-[36px]">
          Packs
        </h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-[20px] text-muted">
          Ready-made skill sets by workflow. Copy one command to install the whole group.
        </p>
      </div>

      {packs.length === 0 ? (
        <p className="text-[13px] text-muted">No packs defined yet.</p>
      ) : (
        <ul className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {packs.map((pack, idx) => {
            const command = `npx skills add ${SITE_URL}/p/${pack.slug}`;
            const delayMs = Math.min(Math.floor(idx / 3) * 40, 80);
            return (
              <li
                key={pack.slug}
                className="group animate-enter relative flex cursor-pointer flex-col justify-between gap-3 rounded-[14px] border border-hairline bg-surface p-4 transition-colors hover:border-ink sm:p-5"
                style={{ '--enter-delay': `${delayMs}ms` }}
              >
                <div className="space-y-2">
                  <div className="flex items-center">
                    <span className="rounded-full border border-hairline bg-elevated px-2.5 py-0.5 text-[10px] uppercase tracking-[1px] text-secondary tabular-nums">
                      {String(pack.skills.length).padStart(2, '0')} {pack.skills.length === 1 ? 'skill' : 'skills'}
                    </span>
                  </div>
                  <Link
                    href={`/p/${pack.slug}`}
                    prefetch={false}
                    className="block text-[20px] font-medium leading-[28px] tracking-[-0.4px] text-ink after:absolute after:inset-0"
                  >
                    {pack.title}
                  </Link>
                  <p className="line-clamp-2 min-h-[38px] text-[13px] leading-[19px] text-secondary">
                    {pack.description}
                  </p>
                </div>
                <div className="relative z-10 flex items-center justify-between gap-2 overflow-hidden rounded-lg bg-elevated px-3 py-2 text-secondary">
                  <code className="min-w-0 flex-1 truncate font-mono text-[12px] leading-[18px]">
                    $ npx skills add …/p/{pack.slug}
                  </code>
                  <CopyButton text={command} label="Copy" ariaLabel={`Copy install command for ${pack.title}`} variant="primary" iconOnly />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
