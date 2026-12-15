import Catalog from '../components/Catalog';
import { getPacks, loadCatalog, loadSkills } from '../lib/catalog';

export default function HomePage() {
  const all = loadSkills();
  const skills = all.map(({ slug, name, description, sourceRepo, stars, featured, topics, hasScripts }) => ({
    slug, name, description, sourceRepo, stars, featured, topics, hasScripts,
  }));
  const repos = [...new Set(all.map((s) => s.sourceRepo).filter(Boolean))].sort();
  const topics = loadCatalog().topics || [];
  const packs = getPacks().map((p) => ({ slug: p.slug, title: p.title, skillSlugs: p.skills.map((s) => s.slug) }));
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
      <Catalog skills={skills} topics={topics} repos={repos} packs={packs} />
    </>
  );
}
