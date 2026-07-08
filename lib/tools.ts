/**
 * Build-time data access layer for the tool directory.
 *
 * Reads and validates `data/tools/*.json`. This module uses `node:fs`,
 * so it must only be imported from Server Components / `generateStaticParams`
 * — never from a Client Component. All pages consume tools through these
 * functions; nothing reads the JSON files directly.
 *
 * Validation is strict: a malformed JSON file fails the build with a
 * descriptive error instead of silently shipping a broken page.
 */

import fs from 'node:fs';
import path from 'node:path';
import type { Tool, ToolCategory, ToolWithIcon } from '@/lib/types';
import { basePath } from '@/lib/site';

const TOOLS_DIR = path.join(process.cwd(), 'data', 'tools');

/** Narrowing helper: non-empty trimmed string. */
function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

/**
 * Validate one raw parsed JSON object into a `Tool`.
 * @throws {Error} with the failing file and field when the shape is invalid.
 */
export function parseTool(raw: unknown, sourceFile: string): Tool {
  const fail = (field: string, expected: string): never => {
    throw new Error(
      `Invalid tool data in ${sourceFile}: field "${field}" ${expected}`,
    );
  };

  if (typeof raw !== 'object' || raw === null) {
    return fail('<root>', 'must be a JSON object');
  }
  const record = raw as Record<string, unknown>;

  if (!isNonEmptyString(record.slug)) fail('slug', 'must be a non-empty string');
  const slug = record.slug as string;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    fail('slug', 'must be kebab-case (lowercase letters, digits, hyphens)');
  }

  if (!isNonEmptyString(record.name)) fail('name', 'must be a non-empty string');
  if (typeof record.tagline !== 'string') fail('tagline', 'must be a string');
  if (typeof record.summary !== 'string') fail('summary', 'must be a string');
  if (typeof record.description !== 'string') fail('description', 'must be a string');

  if (!isNonEmptyString(record.website)) fail('website', 'must be a non-empty string');
  const website = record.website as string;
  let websiteUrl: URL;
  try {
    websiteUrl = new URL(website);
  } catch {
    return fail('website', 'must be a valid absolute URL');
  }
  if (websiteUrl.protocol !== 'https:' && websiteUrl.protocol !== 'http:') {
    fail('website', 'must use http(s)');
  }

  const rawCategory = record.category;
  if (typeof rawCategory !== 'object' || rawCategory === null) {
    fail('category', 'must be an object with id and name');
  }
  const categoryRecord = rawCategory as Record<string, unknown>;
  if (!isNonEmptyString(categoryRecord.id)) fail('category.id', 'must be a non-empty string');
  if (!isNonEmptyString(categoryRecord.name)) fail('category.name', 'must be a non-empty string');
  const category: ToolCategory = {
    id: categoryRecord.id as string,
    name: categoryRecord.name as string,
  };

  if (!isNonEmptyString(record.price)) fail('price', 'must be a non-empty string');
  if (typeof record.featured !== 'boolean') fail('featured', 'must be a boolean');
  if (typeof record.rank !== 'number' || !Number.isFinite(record.rank)) {
    fail('rank', 'must be a finite number');
  }
  if (!isStringArray(record.tags)) fail('tags', 'must be an array of strings');
  if (!isStringArray(record.topPickFor)) fail('topPickFor', 'must be an array of strings');
  if (!isNonEmptyString(record.whyIncluded)) fail('whyIncluded', 'must be a non-empty string');
  if (typeof record.verified !== 'boolean') fail('verified', 'must be a boolean');
  if (typeof record.dateAdded !== 'string') fail('dateAdded', 'must be a string');
  if (!isNonEmptyString(record.emoji)) fail('emoji', 'must be a non-empty string');
  if (record.logo !== null && typeof record.logo !== 'string') {
    fail('logo', 'must be a string path or null');
  }

  return {
    slug,
    name: record.name as string,
    tagline: record.tagline as string,
    summary: record.summary as string,
    description: record.description as string,
    website,
    category,
    price: record.price as string,
    featured: record.featured as boolean,
    rank: record.rank as number,
    tags: record.tags as string[],
    topPickFor: record.topPickFor as string[],
    whyIncluded: record.whyIncluded as string,
    verified: record.verified as boolean,
    dateAdded: record.dateAdded as string,
    emoji: record.emoji as string,
    logo: record.logo as string | null,
  };
}

/**
 * Read, validate, and rank-sort every tool in `data/tools/`.
 * @throws {Error} if the data directory is missing or any file is invalid.
 */
export function getAllTools(): Tool[] {
  if (!fs.existsSync(TOOLS_DIR)) {
    throw new Error(`Tools data directory not found: ${TOOLS_DIR}`);
  }

  const files = fs
    .readdirSync(TOOLS_DIR)
    .filter((file) => file.endsWith('.json'))
    .sort();

  const tools = files.map((file) => {
    const fullPath = path.join(TOOLS_DIR, file);
    let parsed: unknown;
    try {
      parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch (error) {
      throw new Error(
        `Malformed JSON in ${file}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    const tool = parseTool(parsed, file);
    if (`${tool.slug}.json` !== file) {
      throw new Error(`Slug "${tool.slug}" does not match filename ${file}`);
    }
    return tool;
  });

  const slugs = new Set<string>();
  for (const tool of tools) {
    if (slugs.has(tool.slug)) {
      throw new Error(`Duplicate tool slug: ${tool.slug}`);
    }
    slugs.add(tool.slug);
  }

  return tools.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
}

/** Look up a single tool by slug, or return undefined if absent. */
export function getToolBySlug(slug: string): Tool | undefined {
  return getAllTools().find((tool) => tool.slug === slug);
}

/** Distinct categories across all tools, ordered by first appearance (rank order). */
export function getAllCategories(): ToolCategory[] {
  const seen = new Map<string, ToolCategory>();
  for (const tool of getAllTools()) {
    if (!seen.has(tool.category.id)) {
      seen.set(tool.category.id, tool.category);
    }
  }
  return Array.from(seen.values());
}

/**
 * Resolve a tool's icon URL at build time.
 * Preference order: explicit `logo` path → local `/public/icons/<slug>.png`
 * → Google's favicon service for the tool's domain (third-party request at
 * page view time; disclosed in the privacy policy).
 */
export function getToolIconSrc(tool: Tool): string {
  if (tool.logo) return `${basePath}${tool.logo}`;
  const localIcon = path.join(process.cwd(), 'public', 'icons', `${tool.slug}.png`);
  if (fs.existsSync(localIcon)) return `${basePath}/icons/${tool.slug}.png`;
  const domain = new URL(tool.website).hostname;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}

/** Attach the resolved icon URL — the shape components render. */
export function withIcon(tool: Tool): ToolWithIcon {
  return { ...tool, iconSrc: getToolIconSrc(tool) };
}

/** All tools with icons resolved, rank-sorted. */
export function getAllToolsWithIcons(): ToolWithIcon[] {
  return getAllTools().map(withIcon);
}

/**
 * Other tools in the same category, rank order, excluding the tool itself.
 */
export function getRelatedTools(tool: Tool, limit = 3): ToolWithIcon[] {
  return getAllTools()
    .filter(
      (candidate) =>
        candidate.category.id === tool.category.id &&
        candidate.slug !== tool.slug,
    )
    .slice(0, limit)
    .map(withIcon);
}

/** Split long-form description text into paragraphs for rendering. */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}
