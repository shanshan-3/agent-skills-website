import { getResources } from '../../lib/catalog';
import ResourceCatalog from '../../components/ResourceCatalog';

export const metadata = { title: 'Resources — shanshan / toolkit' };

export default function ResourcesPage() {
  const resources = getResources();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[30px] font-medium leading-[42px] tracking-[-0.9px] text-ink sm:text-[36px]">
          Resources
        </h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-[20px] text-muted">
          Tools, docs, and design references I keep coming back to.
        </p>
      </div>
      <ResourceCatalog resources={resources} />
    </div>
  );
}
