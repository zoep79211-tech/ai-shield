/**
 * Site-wide constants. Single place to change the name, URL, or contact
 * address — consumed by layout metadata, sitemap, robots, JSON-LD, and
 * the footer/submit pages.
 */

export const site = {
  name: 'AIShield',
  tagline: 'Best AI Detection Tools — Tested & Reviewed',
  description:
    'Compare the best AI detectors and AI content checkers — free and paid. Every AI detection tool is hand-tested: real accuracy, pricing, and who it fits. No pay-to-rank listings.',
  /**
   * Canonical production URL. Override with NEXT_PUBLIC_SITE_URL in CI once
   * the GitHub Pages URL is known; the fallback keeps local builds working.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zoep79211-tech.github.io/ai-shield',
  /** Contact address for submissions and privacy questions. */
  contactEmail: 'zoep79211@gmail.com',
} as const;

/** basePath prefix for public/ assets referenced via plain <img>/<a> tags. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
