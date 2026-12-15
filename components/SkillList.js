import Link from 'next/link';

export default function SkillList({ skills }) {
  return (
    <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {skills.map((skill) => (
        <li key={skill.slug} className="px-4 py-3">
          <div className="mb-0.5 flex items-baseline justify-between gap-3">
            <Link href={`/skills/${skill.slug}`} prefetch={false} className="font-mono text-sm font-semibold hover:underline">
              {skill.name}
            </Link>
            {skill.stars != null && (
              <span className="shrink-0 font-mono text-[11px] text-amber-600 dark:text-amber-400">★ {skill.stars.toLocaleString()}</span>
            )}
          </div>
          <p className="line-clamp-2 text-[13px] text-zinc-600 dark:text-zinc-400">{skill.description}</p>
        </li>
      ))}
    </ul>
  );
}
