import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSkill, loadSkills } from '../../../lib/catalog';
import MarkdownText from '../../../components/MarkdownText';
import CopyButton from '../../../components/CopyButton';
import DownloadButton from '../../../components/DownloadButton';
import FileExplorer from '../../../components/FileExplorer';

export const dynamicParams = false;

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://agent-skills-website.vercel.app').replace(/\/$/, '');

export function generateStaticParams() {
  return loadSkills().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const skill = getSkill(slug);
  if (!skill) return { title: 'Skill not found — shanshan-3' };
  return {
    title: `${skill.name} — shanshan-3 agent-skills`,
    description: skill.description,
  };
}

function installCommand(skill) {
  return skill.sourceRepo
    ? `npx skills add ${skill.sourceRepo} --skill ${skill.name}`
    : `npx skills add ${SITE_URL}/s/${skill.slug}`;
}

function MetaRows({ frontmatter }) {
  const rows = [];
  const known = [
    ['license', 'License'],
    ['compatibility', 'Compatibility'],
    ['allowed-tools', 'Allowed tools'],
  ];
  for (const [key, label] of known) {
    if (frontmatter[key] != null && frontmatter[key] !== '') {
      rows.push(
        <div key={key} className="flex gap-3 text-[13px]">
          <dt className="w-32 shrink-0 font-mono text-[11px] uppercase tracking-wide text-zinc-500">{label}</dt>
          <dd>{String(frontmatter[key])}</dd>
        </div>,
      );
    }
  }
  if (frontmatter.metadata != null) {
    rows.push(
      <div key="metadata" className="flex gap-3 text-[13px]">
        <dt className="w-32 shrink-0 pt-0.5 font-mono text-[11px] uppercase tracking-wide text-zinc-500">Metadata</dt>
        <dd>
          <pre className="overflow-x-auto rounded-md bg-zinc-100 p-3 font-mono text-[12px] dark:bg-zinc-900">
            {JSON.stringify(frontmatter.metadata, null, 2)}
          </pre>
        </dd>
      </div>,
    );
  }
  if (!rows.length) return null;
  return <dl className="mb-6 space-y-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">{rows}</dl>;
}

export default async function SkillPage({ params }) {
  const { slug } = await params;
  const skill = getSkill(slug);
  if (!skill) notFound();

  const command = installCommand(skill);

  return (
    <article>
      <Link href="/" className="mb-5 inline-block font-mono text-[12px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
        ← all skills
      </Link>

      <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="font-mono text-2xl font-semibold tracking-tight">{skill.name}</h1>
        {skill.featured && (
          <span className="rounded border border-amber-300 px-1.5 py-0.5 font-mono text-[11px] text-amber-700 dark:border-amber-500/40 dark:text-amber-300">Featured</span>
        )}
        {skill.stars != null && (
          <span className="font-mono text-[12px] text-amber-600 dark:text-amber-400">★ {skill.stars.toLocaleString()}</span>
        )}
      </div>
      <p className="mb-5 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{skill.description}</p>

      <div className="mb-3 flex flex-wrap gap-1.5 font-mono text-[11px] text-zinc-500">
        <span>{skill.sourceRepo || 'Local Skill'}</span>
        {(skill.topics || []).map((topic) => (
          <span key={topic} className="rounded border border-zinc-300 px-1.5 py-0.5 dark:border-zinc-700">{topic}</span>
        ))}
      </div>

      {skill.note && (
        <p className="mb-5 rounded-lg border border-zinc-200 px-4 py-3 text-[13px] text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          <span className="font-mono text-[11px] uppercase tracking-wide text-zinc-400">Curator note&nbsp;&nbsp;</span>
          {skill.note}
        </p>
      )}

      {skill.hasScripts && (
        <p className="mb-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-[13px] text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-200">
          This skill includes executable <code className="font-mono">scripts/</code> files. Review them in the file tree below before installing.
        </p>
      )}

      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-100 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px]">{command}</code>
        <CopyButton text={command} label="Copy" ariaLabel="Copy install command" />
        <CopyButton text={skill.raw} label="Copy SKILL.md" ariaLabel="Copy SKILL.md" />
        <DownloadButton raw={skill.raw} />
      </div>

      <MetaRows frontmatter={skill.frontmatter || {}} />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="order-2 lg:order-1">
          <FileExplorer files={skill.files} contents={skill.fileContents || {}} />
        </aside>
        <section className="order-1 min-w-0 lg:order-2">
          <MarkdownText>{skill.body}</MarkdownText>
        </section>
      </div>
    </article>
  );
}
