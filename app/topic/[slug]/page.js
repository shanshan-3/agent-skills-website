import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getResourcesByTopic, getTopic, topicGroups } from '../../../lib/catalog';
import SkillList from '../../../components/SkillList';

export const dynamicParams = false;

export function generateStaticParams() {
  return topicGroups().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  return { title: topic ? `${topic.title} — shanshan-3 agent-skills` : 'Topic not found' };
}

export default async function TopicPage({ params }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  return (
    <>
      <Link href="/topic" prefetch={false} className="mb-5 inline-block font-mono text-[12px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
        ← all topics
      </Link>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">{topic.title}</h1>
      <p className="mb-6 font-mono text-[11px] uppercase tracking-wide text-zinc-500">
        {topic.skills.length} {topic.skills.length === 1 ? 'skill' : 'skills'}
      </p>
      <SkillList skills={topic.skills} />

      <TopicResources title={topic.title} />
    </>
  );
}

function TopicResources({ title }) {
  const resources = getResourcesByTopic(title);
  if (!resources.length) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-3 font-mono text-[11px] uppercase tracking-wide text-zinc-500">Resources</h2>
      <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {resources.map((r) => (
          <li key={r.id} className="px-4 py-3">
            <a href={r.url} target="_blank" rel="noreferrer" className="font-mono text-sm font-semibold hover:underline">
              {r.title}
            </a>
            <span className="ml-3 font-mono text-[11px] text-zinc-500">{r.domain}</span>
            {r.note && <p className="mt-0.5 text-[13px] text-zinc-600 dark:text-zinc-400">{r.note}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
