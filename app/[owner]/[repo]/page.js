import { notFound } from 'next/navigation';
import { getRepo, repoGroups } from '../../../lib/catalog';
import SkillList from '../../../components/SkillList';
import CopyButton from '../../../components/CopyButton';

export const dynamicParams = false;

export function generateStaticParams() {
  return repoGroups().map((g) => {
    const [owner, repo] = g.repo.split('/');
    return { owner, repo };
  });
}

export async function generateMetadata({ params }) {
  const { owner, repo } = await params;
  return { title: `${owner}/${repo} — shanshan-3 agent-skills` };
}

export default async function RepoPage({ params }) {
  const { owner, repo } = await params;
  const group = getRepo(`${owner}/${repo}`);
  if (!group) notFound();

  const command = `npx skills add ${group.repo}`;
  const githubUrl = `https://github.com/${group.repo}`;

  return (
    <>
      <h1 className="mb-2 font-mono text-2xl font-semibold tracking-tight">{group.repo}</h1>
      <p className="mb-5 font-mono text-[12px] text-zinc-500">
        {group.stars != null && <><span className="text-amber-600">★ {group.stars.toLocaleString()}</span> &nbsp;·&nbsp; </>}
        <a href={githubUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">
          github.com/{group.repo}
        </a>
      </p>

      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-100 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px]">{command}</code>
        <CopyButton text={command} label="Copy" ariaLabel="Copy install command" />
      </div>

      <p className="mb-3 font-mono text-[11px] uppercase tracking-wide text-zinc-500">
        {group.skills.length} {group.skills.length === 1 ? 'skill' : 'skills'} from this repo
      </p>
      <SkillList skills={group.skills} />
    </>
  );
}
