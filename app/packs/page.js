import Link from 'next/link';
import { getPacks } from '../../lib/catalog';

export const metadata = { title: 'Packs — shanshan-3 agent-skills' };

export default function PacksPage() {
  const packs = getPacks();
  return (
    <>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">Packs</h1>
      <p className="mb-6 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
        Curated packs of skills, installable in one command from this site&apos;s well-known endpoint.
      </p>
      {packs.length === 0 ? (
        <p className="text-sm text-zinc-500">No packs defined yet.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {packs.map((pack) => (
            <li key={pack.slug}>
              <Link
                href={`/p/${pack.slug}`}
                prefetch={false}
                className="block rounded-lg border border-zinc-200 p-4 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
              >
                <span className="mb-1 block font-mono text-sm font-semibold">{pack.title}</span>
                <span className="mb-2 block text-[13px] text-zinc-600 dark:text-zinc-400">{pack.description}</span>
                <span className="font-mono text-[11px] uppercase tracking-wide text-zinc-500">
                  {pack.skills.length} {pack.skills.length === 1 ? 'skill' : 'skills'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
