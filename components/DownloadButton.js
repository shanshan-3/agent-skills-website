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
      className="pressable shrink-0 rounded-full border border-hairline bg-elevated px-3 py-1.5 text-[10px] uppercase tracking-[1px] text-secondary hover:border-strong hover:text-ink"
    >
      {label}
    </button>
  );
}
