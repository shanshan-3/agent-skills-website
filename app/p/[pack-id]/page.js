import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPack, getPacks } from '../../../lib/catalog';
import { SITE_URL } from '../../../lib/site';
import SkillList from '../../../components/SkillList';
import CopyButton from '../../../components/CopyButton';

export const dynamicParams = false;

export function generateStaticParams() {
  return getPacks().map((p) => ({ 'pack-id': p.slug }));
}

export async function generateMetadata({ params }) {
  const { 'pack-id': packId } = await params;
  const pack = getPack(packId);
  return { title: pack ? `${pack.title} — shanshan-3 agent-skills` : 'Pack not found' };
}

export default async function PackPage({ params }) {
  const { 'pack-id': packId } = await params;
  const pack = getPack(packId);
  if (!pack) notFound();

  const command = `npx skills add ${SITE_URL}/p/${pack.slug}`;

  return (
    <>
      <Link href="/packs" prefetch={false} className="mb-5 inline-block font-mono text-[12px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
        ← all packs
      </Link>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">{pack.title}</h1>
      <p className="mb-4 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{pack.description}</p>

      <div className="mb-5 flex flex-wrap gap-1.5 font-mono text-[11px] text-zinc-500">
        {(pack.topics || []).map((topic) => (
          <span key={topic} className="rounded border border-zinc-300 px-1.5 py-0.5 dark:border-zinc-700">{topic}</span>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-100 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px]">{command}</code>
        <CopyButton text={command} label="Copy" ariaLabel="Copy install command" />
      </div>

      <p className="mb-3 font-mono text-[11px] uppercase tracking-wide text-zinc-500">
        {pack.skills.length} {pack.skills.length === 1 ? 'skill' : 'skills'} in this pack
      </p>
      <SkillList skills={pack.skills} />
    </>
  );
}
