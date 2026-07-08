import Link from 'next/link';
import type { ToolCategory } from '@/lib/types';
import { site } from '@/lib/site';

interface SiteFooterProps {
  /** Category quick-links; passed in so this stays a pure component. */
  categories?: ToolCategory[];
}

/**
 * Global site footer: site name, nav links, category quick-links,
 * dynamically computed copyright year.
 */
export function SiteFooter({ categories = [] }: SiteFooterProps): React.JSX.Element {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-edge">
      <div className="mx-auto max-w-[1200px] px-6 py-14">
        <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div className="max-w-xs">
            <div className="flex items-center gap-2">
              <svg width="24" height="24" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                <path
                  d="M32 4 L54 12 V30 C54 46 45 57 32 60 C19 57 10 46 10 30 V12 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-accent"
                />
                <path
                  d="M20 32 L28.5 40.5 L45 22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-accent"
                />
              </svg>
              <p className="text-[17px] font-bold tracking-heading text-fg">
                {site.name}
              </p>
            </div>
            <p className="mt-3 text-[13px] leading-[18px] text-fg-muted">
              {site.description}
            </p>
          </div>

          <div className="flex gap-16">
            <nav aria-label="Footer">
              <h2 className="text-[13px] font-medium uppercase tracking-caps text-fg-muted">
                Site
              </h2>
              <ul className="mt-4 space-y-2.5">
                {[
                  { href: '/about/', label: 'About' },
                  { href: '/submit/', label: 'Submit a tool' },
                  { href: '/privacy/', label: 'Privacy' },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[15px] text-fg-secondary transition-colors duration-200 hover:text-fg"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {categories.length > 0 && (
              <div className="grid grid-cols-2 gap-8">
                <nav aria-label="Categories - Part 1">
                  <h2 className="text-[13px] font-medium uppercase tracking-caps text-fg-muted">
                    Categories
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {categories.slice(0, Math.ceil(categories.length / 2)).map((category) => (
                      <li key={category.id}>
                        <Link
                          href="/"
                          className="text-[15px] text-fg-secondary transition-colors duration-200 hover:text-fg"
                        >
                          {category.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
                {categories.length > 7 && (
                  <nav aria-label="Categories - Part 2">
                    <ul className="mt-10 space-y-2.5">
                      {categories.slice(Math.ceil(categories.length / 2)).map((category) => (
                        <li key={category.id}>
                          <Link
                            href="/"
                            className="text-[15px] text-fg-secondary transition-colors duration-200 hover:text-fg"
                          >
                            {category.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}
              </div>
            )}
          </div>
        </div>

        <p className="mt-12 border-t border-edge pt-6 text-[13px] text-fg-muted">
          © {year} {site.name}. Every listing is hand-tested — no pay-to-rank,
          no affiliate rankings.
        </p>
      </div>
    </footer>
  );
}
