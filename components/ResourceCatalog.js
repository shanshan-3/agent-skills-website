'use client';

import { useMemo, useState } from 'react';
import { SEARCH_INPUT_ATTR } from '../lib/search-input';

const CATEGORY_ORDER = ['UI Libraries', 'Design', 'AI', 'Dev Tools', 'Learning'];

export default function ResourceCatalog({ resources }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');

  const categories = useMemo(() => {
    const present = new Set(resources.map((r) => r.category || r.topics?.[0]).filter(Boolean));
    return [
      ...CATEGORY_ORDER.filter((c) => present.has(c)),
      ...[...present].filter((c) => !CATEGORY_ORDER.includes(c)),
    ];
  }, [resources]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      const itemCategory = r.category || r.topics?.[0] || '';
      if (category && itemCategory !== category) return false;
      if (!q) return true;
      const haystack = `${r.title} ${r.domain} ${r.note || ''} ${r.url} ${itemCategory}`.toLowerCase();
      return q.split(/\s+/).every((w) => haystack.includes(w));
    });
  }, [resources, query, category]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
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
            placeholder="Search resources by title, domain, or note…"
            aria-label="Search resources"
            className="w-full rounded-full border border-hairline bg-surface py-2.5 pl-10 pr-10 text-[13px] text-ink placeholder-muted outline-none transition-colors focus:border-strong"
          />
          <kbd className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] uppercase tracking-[1px] text-muted">
            /
          </kbd>
        </div>
        <div className="relative w-full sm:w-auto">
          <select
            aria-label="Filter resources by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full appearance-none truncate rounded-full border border-hairline bg-surface py-2.5 pl-4 pr-9 text-[13px] text-ink outline-none transition-colors focus:border-strong sm:w-auto"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
          >
            <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <p className="micro-label">
        {visible.length} {visible.length === 1 ? 'resource' : 'resources'}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-[14px] border border-dashed border-hairline bg-surface p-10 text-center text-[13px] text-muted">
          No resources match these filters.
        </p>
      ) : (
        <ul
          className="animate-enter divide-y divide-hairline overflow-hidden rounded-[14px] border border-hairline bg-surface"
          style={{ '--enter-delay': '0ms' }}
        >
          {visible.map((r) => {
            const pill = r.category || r.topics?.[0];
            return (
              <li key={r.id} className="group relative flex cursor-pointer flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-canvas/60">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[14px] font-semibold tracking-[-0.01em] text-ink after:absolute after:inset-0"
                    >
                      {r.title}
                    </a>
                    <span className="micro-label">{r.domain}</span>
                    {r.featured && (
                      <span className="rounded-full bg-inverted px-2 py-0.5 text-[10px] uppercase tracking-[0.8px] text-ink-inverted">
                        Featured
                      </span>
                    )}
                  </div>
                  {r.note && <p className="text-[13px] text-secondary">{r.note}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {pill && (
                    <span className="rounded-full border border-hairline bg-elevated px-2.5 py-0.5 text-[10px] uppercase tracking-[0.6px] text-secondary">
                      {pill}
                    </span>
                  )}
                  <span aria-hidden="true" className="text-[14px] text-muted">
                    ↗
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
