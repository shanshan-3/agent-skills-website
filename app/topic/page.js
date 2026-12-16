import Link from 'next/link';
import { topicGroups } from '../../lib/catalog';

export const metadata = { title: 'Topics — shanshan-3 agent-skills' };

export default function TopicsPage() {
  const topics = topicGroups();
  const totalSkills = topics.reduce((acc, t) => acc + t.skills.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="micro-label mb-1">Topics // {String(topics.length).padStart(2, '0')} Disciplines</p>
        <h1 className="text-[28px] font-medium tracking-[-0.025em] text-ink sm:text-[34px]">Topics</h1>
        <p className="mt-1 max-w-2xl text-[13px] text-muted">
          Agent skills organized across {topics.length} core engineering, design, and security disciplines ({totalSkills} topic assignments).
        </p>
      </div>

      {topics.length === 0 ? (
        <p className="text-[13px] text-muted">No topics yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic, idx) => (
            <li key={topic.slug}>
              <Link
                href={`/topic/${topic.slug}`}
                prefetch={false}
                className="flex h-full flex-col justify-between rounded-[14px] border border-hairline bg-surface p-5 transition-colors hover:border-strong"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="micro-label">{String(idx + 1).padStart(2, '0')} // Topic</span>
                    <span className="micro-label text-ink">
                      {topic.skills.length} {topic.skills.length === 1 ? 'skill' : 'skills'}
                    </span>
                  </div>
                  <h2 className="mb-2 text-[15px] font-semibold tracking-[-0.01em] text-ink">{topic.title}</h2>
                  <p className="mb-4 line-clamp-2 text-[13px] leading-relaxed text-secondary">
                    {topic.skills.slice(0, 4).map((s) => s.name).join(' · ')}
                  </p>
                </div>
                <span className="micro-label text-ink">Browse Topic →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
