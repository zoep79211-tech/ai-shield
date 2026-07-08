/**
 * Shared domain types for the tool directory.
 *
 * These types are the single contract between the JSON data layer
 * (`data/tools/*.json`) and every page/component that renders a tool.
 * `lib/tools.ts` validates raw JSON against this shape at build time.
 */

/** A category a tool belongs to (id is the URL-safe form). */
export interface ToolCategory {
  /** kebab-case identifier, e.g. "ai-detection" */
  id: string;
  /** Human-readable name, e.g. "AI Detection" */
  name: string;
}

/** A single tool entry, sourced from `data/tools/<slug>.json`. */
export interface Tool {
  /** URL-safe unique identifier; also the JSON filename. */
  slug: string;
  /** Display name. */
  name: string;
  /** One-line hook shown on cards. */
  tagline: string;
  /** Short paragraph summary (front-matter description). */
  summary: string;
  /** Long-form description; plain paragraphs separated by blank lines. */
  description: string;
  /** External homepage URL (https). */
  website: string;
  category: ToolCategory;
  /** Pricing label, e.g. "Free", "Freemium", "Paid". */
  price: string;
  /** Featured tools get top placement and elevated card styling. */
  featured: boolean;
  /** Sort order on listing pages (ascending, 1 = first). */
  rank: number;
  tags: string[];
  /** Audiences this tool is a top pick for. */
  topPickFor: string[];
  /** Editorial rationale — why this tool earned a place in the directory. */
  whyIncluded: string;
  /** Verified badge: the listing has been manually reviewed and confirmed. */
  verified: boolean;
  /** ISO date (YYYY-MM-DD) the tool was added to the directory. */
  dateAdded: string;
  /** Fallback glyph shown when no logo image is provided. */
  emoji: string;
  /** Path to a logo under /public, or null to use the emoji. */
  logo: string | null;
}

/**
 * A `Tool` with its icon URL resolved at build time.
 * This is the shape pages pass to presentational components, which must
 * never resolve icons themselves (that requires `node:fs`).
 */
export interface ToolWithIcon extends Tool {
  /** Absolute or base-path-prefixed URL for the tool's 48–128px icon. */
  iconSrc: string;
}
