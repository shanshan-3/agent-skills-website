'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { slugifyTopic } from '../lib/topics';
import { SEARCH_INPUT_ATTR } from '../lib/search-input';

const selectClass =
  'rounded-md border border-zinc-300 bg-white px-2 py-1.5 font-mono text-[12px] text-zinc-700 outline-none focus:border-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:focus:border-zinc-500';

function matches(skill, q) {
  const haystack = [skill.name, skill.slug, skill.description, skill.sourceRepo || '', ...(skill.topics || [])]
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export default function Catalog({ skills, topics = [], repos = [], packs = [] }) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');
  const [repo, setRepo] = useState('');
  const [pack, setPack] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const packSkillSlugs = useMemo(
    () => (pack ? new Set((packs.find((p) => p.slug === pack) || {}).skillSlugs || []) : null),
    [packs, pack],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter((s) => {
      if (q && !matches(s, q)) return false;
      if (topic && !(s.topics || []).some((t) => slugifyTopic(t) === topic)) return false;
      if (repo && s.sourceRepo !== repo) return false;
      if (packSkillSlugs && !packSkillSlugs.has(s.slug)) return false;
      if (featuredOnly && !s.featured) return false;
      return true;
    });
  }, [skills, query, topic, repo, packSkillSlugs, featuredOnly]);

  return (
    <div>
      <div className="relative mb-6">
        <input
          {...{ [SEARCH_INPUT_ATTR]: true }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search skills, topics, repos…"
          aria-label="Search skills"
          className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 pr-10 font-mono text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-600 dark:focus:border-zinc-500"
        />
        <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-zinc-300 px-1.5 font-mono text-[11px] text-zinc-400 dark:border-zinc-700 dark:text-zinc-500">/</kbd>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select aria-label="Filter by topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={selectClass}>
          <option value="">All topics</option>
          {topics.map((t) => (
            <option key={t.slug} value={t.slug}>{t.title}</option>
          ))}
        </select>
        <select aria-label="Filter by source repo" value={repo} onChange={(e) => setRepo(e.target.value)} className={selectClass}>
          <option value="">All source repos</option>
          {repos.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <select aria-label="Filter by pack" value={pack} onChange={(e) => setPack(e.target.value)} className={selectClass}>
          <option value="">All packs</option>
          {packs.map((p) => (
            <option key={p.slug} value={p.slug}>{p.title}</option>
          ))}
        </select>
        <button
          type="button"
          aria-pressed={featuredOnly}
          onClick={() => setFeaturedOnly((v) => !v)}
          className={`rounded-md border px-2.5 py-1.5 font-mono text-[12px] ${
            featuredOnly
              ? 'border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500/50 dark:bg-amber-950/40 dark:text-amber-300'
              : 'border-zinc-300 text-zinc-600 hover:border-zinc-500 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-500'
          }`}
        >
          Featured
        </button>
      </div>

      <p className="mb-4 font-mono text-[11px] uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
        {visible.length} {visible.length === 1 ? 'skill' : 'skills'}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
          {query ? <>No skills match “{query}”.</> : 'No skills match these filters.'}
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((skill) => (
            <li
              key={skill.slug}
              className="rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
            >
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <Link href={`/skills/${skill.slug}`} prefetch={false} className="font-mono text-sm font-semibold text-zinc-900 hover:underline dark:text-zinc-100">{skill.name}</Link>
                {skill.stars != null && (
                  <span className="shrink-0 font-mono text-[11px] text-amber-600 dark:text-amber-400">★ {skill.stars.toLocaleString()}</span>
                )}
              </div>
              <p className="mb-3 line-clamp-3 min-h-[3.75rem] text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                {skill.description}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                {skill.featured && (
                  <span className="rounded border border-amber-300 px-1.5 py-0.5 text-amber-700 dark:border-amber-500/40 dark:text-amber-300">Featured</span>
                )}
                {skill.sourceRepo ? (
                  <span className="text-zinc-500 dark:text-zinc-500">{skill.sourceRepo}</span>
                ) : (
                  <span className="text-zinc-500 dark:text-zinc-500">Local Skill</span>
                )}
                {skill.hasScripts && (
                  <span className="rounded border border-zinc-300 px-1.5 py-0.5 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">scripts/</span>
                )}
                {(skill.topics || []).map((topic) => (
                  <span key={topic} className="rounded border border-zinc-300 px-1.5 py-0.5 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">{topic}</span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
