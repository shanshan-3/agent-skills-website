import fs from 'node:fs';
import path from 'node:path';
import Catalog from '../components/Catalog';

function loadSkills() {
  const file = path.join(process.cwd(), 'data', 'catalog.json');
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8')).skills || [];
}

export default function HomePage() {
  const skills = loadSkills();
  return (
    <>
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Agent Skills, curated.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          The skills installed on this machine — browsable, searchable, and installable with{' '}
          <code className="font-mono text-[13px] text-zinc-900 dark:text-zinc-100">npx skills add</code>.
        </p>
      </div>
      <Catalog skills={skills} />
    </>
  );
}
