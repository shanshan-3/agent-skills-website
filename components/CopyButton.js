'use client';

import { useState } from 'react';

export default function CopyButton({ text, label = 'Copy', ariaLabel }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={ariaLabel || label}
      className="shrink-0 rounded-md border border-zinc-300 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide text-zinc-600 hover:border-zinc-500 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-zinc-100"
    >
      {done ? 'Copied' : label}
    </button>
  );
}
