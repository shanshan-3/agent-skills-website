import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSkill, loadSkills } from '../../../lib/catalog';
import CopyButton from '../../../components/CopyButton';
import DownloadButton from '../../../components/DownloadButton';
import FileExplorer from '../../../components/FileExplorer';
import { SITE_URL } from '../../../lib/site';

export const dynamicParams = false;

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

const DEFAULT_COMPATIBILITY = 'Claude · Cursor · Codex · AGY';
const DEFAULT_COMPATIBILITY_TITLE =
  'Compatible with Claude Code, Cursor, Codex, Antigravity, GitHub Copilot, Gemini CLI, OpenCode, and any agentskills.io agent';

function SpecTable({ frontmatter, skill }) {
  const customCompat = frontmatter.compatibility != null && frontmatter.compatibility !== '';
  const rows = [
    {
      key: 'compatibility',
      label: 'Compatibility',
      value: customCompat ? String(frontmatter.compatibility) : DEFAULT_COMPATIBILITY,
      title: customCompat ? String(frontmatter.compatibility) : DEFAULT_COMPATIBILITY_TITLE,
    },
    { key: 'source', label: 'Source', value: skill.sourceRepo || 'Local Skill' },
    { key: 'files', label: 'Files', value: `${skill.files.length} bundled` },
  ];

  return (
    <dl className="self-start divide-y divide-hairline overflow-hidden rounded-[14px] border border-hairline bg-surface">
      {rows.map((r) => (
        <div key={r.key} className="flex items-center justify-between gap-4 px-4 py-3 text-[13px]">
          <dt className="micro-label shrink-0">{r.label}</dt>
          <dd className="truncate text-right text-ink" title={r.title || r.value}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function SkillPage({ params }) {
  const { slug } = await params;
  const skill = getSkill(slug);
  if (!skill) notFound();

  const command = installCommand(skill);
  const skillMd = skill.fileContents?.['SKILL.md'] || '';

  return (
    <article className="space-y-5">
      <Link href="/" prefetch={false} className="micro-label inline-block hover:text-ink">
        ← all skills
      </Link>

      <div
        className="animate-enter grid gap-5 xl:grid-cols-[1fr_360px] xl:items-start"
        style={{ '--enter-delay': '0ms' }}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[30px] font-medium leading-[42px] tracking-[-0.9px] text-ink sm:text-[36px]">{skill.name}</h1>
            {skill.featured && (
              <span className="rounded-full bg-inverted px-2.5 py-0.5 text-[10px] uppercase tracking-[0.8px] text-ink-inverted">
                Featured
              </span>
            )}
            {skill.stars != null && (
              <span className="rounded-full border border-hairline bg-elevated px-2.5 py-0.5 text-[11px] text-amber-600">
                ★ {skill.stars.toLocaleString()}
              </span>
            )}
          </div>
          <p className="max-w-3xl text-[14px] leading-relaxed text-secondary">{skill.description}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[12px] text-muted">{skill.sourceRepo || 'Local Skill'}</span>
            {(skill.topics || []).map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-hairline bg-elevated px-2.5 py-0.5 text-[10px] uppercase tracking-[0.6px] text-secondary"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>

        <SpecTable frontmatter={skill.frontmatter || {}} skill={skill} />
      </div>

      {skill.note && (
        <p className="rounded-[12px] border border-hairline bg-surface px-4 py-3 text-[13px] text-secondary">
          <span className="micro-label mr-3">Curator note</span>
          {skill.note}
        </p>
      )}

      {skill.hasScripts && (
        <p className="rounded-[12px] border border-strong bg-elevated px-4 py-3 text-[13px] text-ink">
          This skill includes executable <code className="font-semibold">scripts/</code> files. Review them in the file tree below before installing.
        </p>
      )}

      <div
        className="animate-enter flex flex-col gap-2.5 rounded-[12px] border border-strong bg-surface px-4 py-3 md:flex-row md:items-center md:px-[18px]"
        style={{ '--enter-delay': '30ms' }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12.5px] leading-[18px] text-ink">
            $ {command}
          </code>
          <CopyButton text={command} label="Copy" ariaLabel="Copy install command" variant="primary" iconOnly />
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-2.5 md:shrink-0 md:border-t-0 md:pt-0">
          <CopyButton text={skillMd} label="Copy SKILL.md" ariaLabel="Copy SKILL.md" />
          <DownloadButton raw={skillMd} />
        </div>
      </div>

      <FileExplorer
        files={skill.files}
        contents={skill.fileContents || {}}
        defaultBody={skill.body}
      />
    </article>
  );
}
