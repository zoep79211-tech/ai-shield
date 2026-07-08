'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ToolCategory, ToolWithIcon } from '@/lib/types';
import { ToolCard } from '@/components/tool-card';

interface DirectoryExplorerProps {
  tools: ToolWithIcon[];
  categories: ToolCategory[];
}

/**
 * Client-side search + category filtering over the statically embedded tool
 * list, plus a fade-up entrance on scroll (IntersectionObserver — no
 * animation library). The only client component in the app; everything it
 * receives is build-time data serialized into the page.
 */
export function DirectoryExplorer({
  tools,
  categories,
}: DirectoryExplorerProps): React.JSX.Element {
  const [query, setQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo<ToolWithIcon[]>(() => {
    const needle = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (activeCategory !== null && tool.category.id !== activeCategory) {
        return false;
      }
      if (needle.length === 0) return true;
      const haystack =
        `${tool.name} ${tool.tagline} ${tool.tags.join(' ')}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [tools, query, activeCategory]);

  // Fade-up entrance for cards as they scroll into view.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
    );
    for (const card of Array.from(grid.querySelectorAll('.reveal'))) {
      observer.observe(card);
    }
    return () => observer.disconnect();
  }, [filtered]);

  return (
    <section aria-label="Tool directory">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold leading-tight tracking-heading text-fg sm:text-[28px]">
            Tools That{' '}
            <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
              Actually Work
            </span>
          </h1>
          <p className="mt-1.5 text-[14px] leading-6 text-fg-secondary">
            Curated AI &amp; web tools for creators — tested, not guessed.
          </p>
        </div>
        {/* Search */}
        <div className="relative max-w-md">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 fill-none stroke-fg-muted stroke-[1.75]"
          >
            <circle cx="9" cy="9" r="6" />
            <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools, tags…"
            aria-label="Search tools"
            className="h-11 w-full appearance-none rounded-[10px] border border-edge bg-surface pl-10 pr-4 text-[15px] leading-6 text-fg placeholder:text-fg-muted transition-colors duration-150 focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
            style={{
              scrollbarColor: 'var(--color-edge) var(--color-surface)',
              scrollbarWidth: 'thin',
            }}
          />
        </div>
      </div>

      {/* Category pills — horizontal scroll on mobile */}
      <div className="relative mt-5">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="flex gap-2 overflow-x-auto pb-3 scroll-smooth bg-transparent"
          style={{
            scrollBehavior: 'smooth',
            msOverflowStyle: 'none',
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--color-edge) var(--color-surface)',
          }}
        >
          <CategoryPill
            label="All"
            active={activeCategory === null}
            onClick={() => setActiveCategory(null)}
          />
          {categories.map((category) => (
            <CategoryPill
              key={category.id}
              label={category.name}
              active={activeCategory === category.id}
              onClick={() =>
                setActiveCategory((current) =>
                  current === category.id ? null : category.id,
                )
              }
            />
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div
          ref={gridRef}
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filtered.map((tool) => (
            <div key={tool.slug} className="reveal flex">
              <ToolCard tool={tool} />
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-12 text-[15px] leading-6 text-fg-secondary">
          No tools match &ldquo;{query}&rdquo;
          {activeCategory !== null ? ' in this category' : ''}. Try a different
          search.
        </p>
      )}
    </section>
  );
}

interface CategoryPillProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function CategoryPill({ label, active, onClick }: CategoryPillProps): React.JSX.Element {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium leading-[18px] transition-colors duration-150 ${active
        ? 'bg-accent text-fg'
        : 'border border-edge bg-surface text-fg-secondary hover:border-accent-edge hover:text-fg'
        }`}
    >
      {label}
    </button>
  );
}
