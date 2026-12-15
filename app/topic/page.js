import Link from 'next/link';
import { topicGroups } from '../../lib/catalog';

export const metadata = { title: 'Topics — shanshan-3 agent-skills' };

export default function TopicsPage() {
  const topics = topicGroups();
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Topics</h1>
      {topics.length === 0 ? (
        <p className="text-sm text-zinc-500">No topics yet.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <li key={topic.slug}>
              <Link
                href={`/topic/${topic.slug}`}
                prefetch={false}
                className="block rounded-lg border border-zinc-200 p-4 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
              >
                <span className="mb-1 block font-mono text-sm font-semibold">{topic.title}</span>
                <span className="font-mono text-[11px] uppercase tracking-wide text-zinc-500">
                  {topic.skills.length} {topic.skills.length === 1 ? 'skill' : 'skills'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
