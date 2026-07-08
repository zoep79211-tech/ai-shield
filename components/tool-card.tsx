import Link from 'next/link';
import type { ToolWithIcon } from '@/lib/types';
import { ToolIcon } from '@/components/tool-icon';

interface ToolCardProps {
  tool: ToolWithIcon;
}

/**
 * A single tool entry in the directory grid.
 *
 * Layout (per design reference): 48px icon left; name + 2-line clamped
 * description right; price top-right; category pill + badges in the footer
 * row. Whole card is one link. Hover: -4px lift, accent-tinted border,
 * surface shift — 200ms ease, no drop shadows.
 */
export function ToolCard({ tool }: ToolCardProps): React.JSX.Element {
  return (
    <Link
      href={`/tools/${tool.slug}/`}
      className="group relative flex w-full flex-col rounded-xl border border-edge bg-surface p-4 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-accent-edge hover:bg-surface-hover sm:p-5"
    >
      <div className="flex items-start gap-3">
        <ToolIcon src={tool.iconSrc} name={tool.name} size={48} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[16px] font-semibold leading-5 text-fg transition-colors duration-200 group-hover:text-accent-hover">
              {tool.name}
            </h3>
          </div>
          <p className="mt-1 line-clamp-2 text-[13px] leading-[18px] text-fg-secondary">
            {tool.tagline}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {tool.featured && (
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[12px] font-medium leading-4 text-accent-hover">
            Featured
          </span>
        )}
        {tool.verified && (
          <span className="rounded-full px-2 py-0.5 text-[12px] font-medium leading-4 text-success">
            ✓ Verified
          </span>
        )}
        <span className="rounded-full border border-edge px-2.5 py-0.5 text-[12px] font-medium leading-4 text-fg-muted">
          {tool.price}
        </span>
      </div>
    </Link>
  );
}
