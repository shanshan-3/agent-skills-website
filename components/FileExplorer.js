'use client';

import { useState } from 'react';
import MarkdownText from './MarkdownText';

export default function FileExplorer({ files, contents }) {
  const [selected, setSelected] = useState(null);
  const rawContent = selected ? contents[selected] : undefined;
  const isMd = selected && /\.md$/i.test(selected);
  const isSkillMd = selected && selected.split('/').pop() === 'SKILL.md';
  const content = isSkillMd && rawContent ? rawContent.replace(/^---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/, '') : rawContent;

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
      <p className="border-b border-zinc-200 px-3 py-2 font-mono text-[11px] uppercase tracking-wide text-zinc-500 dark:border-zinc-800">
        Files ({files.length})
      </p>
      <ul className="max-h-80 overflow-y-auto border-b border-zinc-200 dark:border-zinc-800">
        {files.map((file) => (
          <li key={file}>
            <button
              type="button"
              onClick={() => setSelected(file)}
              aria-pressed={selected === file}
              className={`block w-full truncate px-3 py-1.5 text-left font-mono text-[12px] ${
                selected === file
                  ? 'bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
              }`}
              title={file}
            >
              {file}
            </button>
          </li>
        ))}
      </ul>
      <div className="max-h-96 overflow-auto p-3">
        {!selected && (
          <p className="text-[13px] text-zinc-500 dark:text-zinc-500">Select a file to preview it.</p>
        )}
        {selected && content === undefined && (
          <p className="text-[13px] text-zinc-500 dark:text-zinc-500">
            Preview unavailable — binary file.
          </p>
        )}
        {selected && content !== undefined && isMd && <MarkdownText>{content}</MarkdownText>}
        {selected && content !== undefined && !isMd && (
          <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed">{content}</pre>
        )}
      </div>
    </div>
  );
}
