import Link from 'next/link';
import Catalog from '../components/Catalog';
import CopyButton from '../components/CopyButton';
import { getPacks, loadCatalog, loadSkills } from '../lib/catalog';
import { SITE_URL } from '../lib/site';

const AGENT_ICONS = [
  {
    name: 'Claude Code',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Cursor',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M12 22V12m0 0 9-5m-9 5L3 7" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: 'OpenAI Codex',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <polyline points="4 17 10 11 4 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="12" y1="19" x2="20" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Gemini CLI & Antigravity',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2c.6 5.5 4.5 9.4 10 10-5.5.6-9.4 4.5-10 10-.6-5.5-4.5-9.4-10-10 5.5-.6 9.4-4.5 10-10Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: 'GitHub Copilot',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="7" width="18" height="11" rx="5.5" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="9.5" cy="12.5" r="1.4" fill="currentColor" />
        <circle cx="14.5" cy="12.5" r="1.4" fill="currentColor" />
      </svg>
    ),
  },
];

export default function HomePage() {
  const all = loadSkills();
  const skills = all.map(({ slug, name, description, sourceRepo, stars, featured, topics, hasScripts }) => ({
    slug, name, description, sourceRepo, stars, featured, topics, hasScripts,
  }));
  const repos = [...new Set(all.map((s) => s.sourceRepo).filter(Boolean))].sort();
  const topics = loadCatalog().topics || [];
  const packs = getPacks().map((p) => ({ slug: p.slug, title: p.title, skillSlugs: p.skills.map((s) => s.slug) }));
  const quickInstallCmd = `npx skills add ${SITE_URL}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-6 pt-1 xl:flex-row xl:items-end xl:gap-7">
        <div className="min-w-0 flex-1 space-y-3">
          <h1 className="text-[36px] font-medium leading-[1.12] tracking-[-0.03em] text-ink sm:text-[48px]">
            Agent Skills
          </h1>
          <p className="max-w-[560px] text-[15px] leading-[24px] text-secondary">
            The agent skills I keep across projects. Open any skill to read its instructions and files, or install the whole set at once.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="micro-label">Works with</span>
            <div className="flex items-center gap-3 text-secondary">
              {AGENT_ICONS.map((agent) => (
                <span
                  key={agent.name}
                  title={agent.name}
                  aria-label={agent.name}
                  className="inline-flex items-center justify-center transition-colors hover:text-ink"
                >
                  {agent.icon}
                </span>
              ))}
            </div>
            <span className="text-[12px] text-muted">+ more</span>
          </div>
        </div>

        <div
          className="animate-enter flex w-full shrink-0 flex-col items-start gap-3.5 xl:w-[490px] xl:items-end"
          style={{ '--enter-delay': '0ms' }}
        >
          <Link
            href="/packs"
            prefetch={false}
            className="pressable inline-flex items-center rounded-full bg-inverted px-[18px] py-[10px] text-[13px] text-ink-inverted hover:opacity-90"
          >
            Browse {packs.length} Packs →
          </Link>

          <div className="flex w-full flex-col gap-2.5 rounded-[14px] bg-inverted px-5 py-[18px] text-ink-inverted">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-[1px] text-ink-inverted">Quick Install</span>
              <CopyButton
                text={quickInstallCmd}
                label="Copy"
                ariaLabel="Copy quick install command"
                variant="inverted-subtle"
                iconOnly
              />
            </div>
            <div className="overflow-hidden rounded-lg bg-[#18181b] px-3 py-[9px] font-mono text-[12px] leading-[18px] text-ink-inverted">
              <code className="block truncate">$ {quickInstallCmd}</code>
            </div>
          </div>
        </div>
      </div>

      <Catalog skills={skills} topics={topics} repos={repos} packs={packs} />
    </div>
  );
}
