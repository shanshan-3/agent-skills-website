'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { slugifyTopic } from '../lib/topics';
import { SEARCH_INPUT_ATTR } from '../lib/search-input';

const selectClass =
  'w-full min-w-0 appearance-none truncate rounded-lg border border-hairline bg-canvas py-2 pl-3 pr-8 text-[13px] text-secondary outline-none transition-colors focus:border-strong sm:w-auto sm:py-1.5 sm:text-[12px]';

function FilterSelect({ ariaLabel, value, onChange, wrapperClassName = '', children }) {
  return (
    <div className={`relative min-w-0 ${wrapperClassName}`}>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selectClass}
      >
        {children}
      </select>
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted"
      >
        <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

const SHORT_TOPIC_LABELS = {
  'Engineering Workflow': 'Engineering',
  'Web & Performance': 'Web & Perf',
  'Security & Audits': 'Security',
  'Writing & Copy': 'Writing',
  'Mobile & Expo': 'Mobile',
  'UI & Design': 'UI & Design',
};

function shortTopicLabel(topic) {
  return SHORT_TOPIC_LABELS[topic] || topic;
}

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
      return true;
    });
  }, [skills, query, topic, repo, packSkillSlugs]);

  return (
    <section
      className="animate-enter rounded-[14px] border border-hairline bg-surface p-5 sm:p-6"
      style={{ '--enter-delay': '40ms' }}
    >
      <div className="relative mb-4">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        >
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          {...{ [SEARCH_INPUT_ATTR]: true }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search skills, topics, repos…"
          aria-label="Search skills"
          className="w-full rounded-full border border-hairline bg-canvas py-2.5 pl-10 pr-11 text-[13px] text-ink placeholder-muted outline-none transition-colors focus:border-strong"
        />
        <kbd className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full bg-elevated px-2 py-0.5 text-[10px] text-secondary">
          /
        </kbd>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <FilterSelect ariaLabel="Filter by topic" value={topic} onChange={setTopic}>
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t.slug} value={t.slug}>{t.title}</option>
            ))}
          </FilterSelect>
          <FilterSelect ariaLabel="Filter by pack" value={pack} onChange={setPack}>
            <option value="">All packs</option>
            {packs.map((p) => (
              <option key={p.slug} value={p.slug}>{p.title}</option>
            ))}
          </FilterSelect>
          <FilterSelect
            ariaLabel="Filter by source repo"
            value={repo}
            onChange={setRepo}
            wrapperClassName="col-span-2 sm:col-span-1"
          >
            <option value="">All source repos</option>
            {repos.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </FilterSelect>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <p className="micro-label">
            {visible.length} {visible.length === 1 ? 'skill' : 'skills'}
          </p>
          {(topic || repo || pack) && (
            <button
              type="button"
              onClick={() => {
                setTopic('');
                setRepo('');
                setPack('');
              }}
              className="text-[12px] text-secondary underline decoration-hairline underline-offset-4 transition-colors hover:text-ink"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-hairline p-10 text-center text-[13px] text-muted">
          {query ? <>No skills match “{query}”.</> : 'No skills match these filters.'}
        </p>
      ) : (
        <ul className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((skill) => (
            <li
              key={skill.slug}
              className="group relative flex cursor-pointer flex-col justify-between rounded-[10px] border border-hairline bg-canvas p-4 transition-colors hover:border-ink"
            >
              <div>
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <Link
                    href={`/skills/${skill.slug}`}
                    prefetch={false}
                    className="text-[14px] font-semibold tracking-[-0.01em] text-ink after:absolute after:inset-0"
                  >
                    {skill.name}
                  </Link>
                  {skill.stars != null && (
                    <span className="shrink-0 text-[10px] tracking-[0.5px] text-amber-600">
                      ★ {skill.stars.toLocaleString()}
                    </span>
                  )}
                </div>
                <p className="mb-3.5 line-clamp-3 min-h-[3.75rem] text-[13px] leading-relaxed text-secondary">
                  {skill.description}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span
                  title={skill.sourceRepo || 'Local Skill'}
                  className="min-w-0 flex-1 truncate text-[10px] uppercase tracking-[0.8px] text-muted"
                >
                  {skill.sourceRepo || 'Local Skill'}
                </span>
                <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
                  {(skill.topics || []).slice(0, 1).map((t) => (
                    <span
                      key={t}
                      title={t}
                      className="rounded-full border border-hairline bg-elevated px-2.5 py-0.5 text-[10px] uppercase tracking-[0.6px] text-secondary"
                    >
                      {shortTopicLabel(t)}
                    </span>
                  ))}
                  {skill.hasScripts && (
                    <span className="rounded-full border border-strong px-2 py-0.5 text-[10px] uppercase tracking-[0.6px] text-ink">
                      scripts/
                    </span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
