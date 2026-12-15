import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTopic, topicGroups } from '../../../lib/catalog';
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
      <Link href="/topic" className="mb-5 inline-block font-mono text-[12px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
        ← all topics
      </Link>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">{topic.title}</h1>
      <p className="mb-6 font-mono text-[11px] uppercase tracking-wide text-zinc-500">
        {topic.skills.length} {topic.skills.length === 1 ? 'skill' : 'skills'}
      </p>
      <SkillList skills={topic.skills} />
    </>
  );
}
