import { getResources } from '../../lib/catalog';
import ResourceCatalog from '../../components/ResourceCatalog';

export const metadata = { title: 'Resources — shanshan-3 agent-skills' };

export default function ResourcesPage() {
  const resources = getResources();
  return (
    <>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">Resources</h1>
      <p className="mb-6 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
        Developer Resources worth keeping, imported from Chrome bookmarks and classified by topic.
      </p>
      <ResourceCatalog resources={resources} />
    </>
  );
}
