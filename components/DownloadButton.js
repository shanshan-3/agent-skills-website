'use client';

export default function DownloadButton({ raw, filename = 'SKILL.md', label = 'Download SKILL.md' }) {
  function download() {
    const url = URL.createObjectURL(new Blob([raw], { type: 'text/markdown' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={download}
      aria-label={label}
      className="shrink-0 rounded-md border border-zinc-300 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide text-zinc-600 hover:border-zinc-500 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-zinc-100"
    >
      {label}
    </button>
  );
}
