import Link from 'next/link';
import { site } from '@/lib/site';

const navLinks = [
  { href: '/about/', label: 'About' },
  { href: '/submit/', label: 'Submit a tool' },
] as const;

/**
 * Global site header. Sticky, hairline-bordered, translucent over content.
 */
export function SiteHeader(): React.JSX.Element {
  return (
    <header className="sticky top-0 z-40 border-b border-edge bg-base/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
        <Link
          href="/"
          className="group flex items-center gap-2 text-[17px] font-bold tracking-heading text-fg transition-colors duration-200 hover:text-accent-hover"
        >
          <svg width="20" height="20" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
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
          {site.name}
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-fg-secondary transition-colors duration-200 hover:text-fg"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
