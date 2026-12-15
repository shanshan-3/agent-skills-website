'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

function matches(skill, q) {
  const haystack = [skill.name, skill.slug, skill.description, skill.sourceRepo || '', ...(skill.topics || [])]
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export default function Catalog({ skills }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    function onKey(e) {
      const t = e.target;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? skills.filter((s) => matches(s, q)) : skills;
  }, [skills, query]);

  return (
    <div>
      <div className="relative mb-6">
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search skills, topics, repos…"
          aria-label="Search skills"
          className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 pr-10 font-mono text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-600 dark:focus:border-zinc-500"
        />
        <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-zinc-300 px-1.5 font-mono text-[11px] text-zinc-400 dark:border-zinc-700 dark:text-zinc-500">/</kbd>
      </div>

      <p className="mb-4 font-mono text-[11px] uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
        {visible.length} {visible.length === 1 ? 'skill' : 'skills'}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
          No skills match “{query}”.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((skill) => (
            <li
              key={skill.slug}
              className="rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
            >
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <Link href={`/skills/${skill.slug}`} className="font-mono text-sm font-semibold text-zinc-900 hover:underline dark:text-zinc-100">{skill.name}</Link>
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
