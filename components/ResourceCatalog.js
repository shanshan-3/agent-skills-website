'use client';

import { useMemo, useState } from 'react';
import { SEARCH_INPUT_ATTR } from '../lib/search-input';

export default function ResourceCatalog({ resources }) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');

  const topics = useMemo(
    () => [...new Set(resources.flatMap((r) => r.topics || []))],
    [resources],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (topic && !(r.topics || []).includes(topic)) return false;
      if (!q) return true;
      const haystack = `${r.title} ${r.domain} ${r.note || ''} ${r.url}`.toLowerCase();
      return q.split(/\s+/).every((w) => haystack.includes(w));
    });
  }, [resources, query, topic]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          {...{ [SEARCH_INPUT_ATTR]: true }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search resources by title, domain, or note…"
          aria-label="Search resources"
          className="min-w-56 flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 font-mono text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-600 dark:focus:border-zinc-500"
        />
        <select
          aria-label="Filter resources by topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 font-mono text-[12px] text-zinc-700 outline-none focus:border-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:focus:border-zinc-500"
        >
          <option value="">All topics</option>
          {topics.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <p className="mb-4 font-mono text-[11px] uppercase tracking-wide text-zinc-500">
        {visible.length} {visible.length === 1 ? 'resource' : 'resources'}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-800">
          No resources match these filters.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {visible.map((r) => (
            <li key={r.id} className="px-4 py-3">
              <div className="mb-0.5 flex flex-wrap items-baseline gap-x-3">
                <a href={r.url} target="_blank" rel="noreferrer" className="font-mono text-sm font-semibold hover:underline">
                  {r.title}
                </a>
                <span className="font-mono text-[11px] text-zinc-500">{r.domain}</span>
                {r.featured && (
                  <span className="rounded border border-amber-300 px-1.5 py-0.5 font-mono text-[11px] text-amber-700 dark:border-amber-500/40 dark:text-amber-300">Featured</span>
                )}
              </div>
              {r.note && <p className="mb-1 text-[13px] text-zinc-600 dark:text-zinc-400">{r.note}</p>}
              <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-zinc-500">
                {(r.topics || []).map((t) => (
                  <span key={t} className="rounded border border-zinc-300 px-1.5 py-0.5 dark:border-zinc-700">{t}</span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
