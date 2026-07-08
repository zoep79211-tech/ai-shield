import { describe, expect, it } from 'vitest';
import {
  getAllCategories,
  getAllTools,
  getRelatedTools,
  getToolBySlug,
  getToolIconSrc,
  parseTool,
  splitParagraphs,
  withIcon,
} from '@/lib/tools';
import type { Tool } from '@/lib/types';

/** A minimal valid raw tool object for parseTool tests. */
function validRawTool(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    slug: 'example-tool',
    name: 'Example Tool',
    tagline: 'An example.',
    summary: 'Summary.',
    description: 'First paragraph.\n\nSecond paragraph.',
    website: 'https://example.com',
    category: { id: 'ai-detection', name: 'AI Detection' },
    price: 'Free',
    featured: false,
    rank: 1,
    tags: ['free'],
    topPickFor: ['Writers'],
    whyIncluded: 'It fills a gap no other tool covers.',
    verified: false,
    dateAdded: '2025-01-01',
    emoji: '🔧',
    logo: null,
    ...overrides,
  };
}

describe('parseTool', () => {
  it('accepts a fully valid tool', () => {
    const tool: Tool = parseTool(validRawTool(), 'example-tool.json');
    expect(tool.slug).toBe('example-tool');
    expect(tool.category.name).toBe('AI Detection');
  });

  it('rejects non-object input', () => {
    expect(() => parseTool(null, 'x.json')).toThrow(/must be a JSON object/);
    expect(() => parseTool('str', 'x.json')).toThrow(/must be a JSON object/);
  });

  it('rejects a non-kebab-case slug', () => {
    expect(() =>
      parseTool(validRawTool({ slug: 'Bad Slug' }), 'x.json'),
    ).toThrow(/kebab-case/);
  });

  it('rejects an invalid website URL', () => {
    expect(() =>
      parseTool(validRawTool({ website: 'not a url' }), 'x.json'),
    ).toThrow(/valid absolute URL/);
  });

  it('rejects a non-http(s) website protocol', () => {
    expect(() =>
      parseTool(validRawTool({ website: 'javascript:alert(1)' }), 'x.json'),
    ).toThrow(/http\(s\)/);
  });

  it('rejects missing category name', () => {
    expect(() =>
      parseTool(validRawTool({ category: { id: 'x' } }), 'x.json'),
    ).toThrow(/category\.name/);
  });

  it('rejects a non-numeric rank', () => {
    expect(() =>
      parseTool(validRawTool({ rank: '1' }), 'x.json'),
    ).toThrow(/finite number/);
  });

  it('rejects tags containing non-strings', () => {
    expect(() =>
      parseTool(validRawTool({ tags: ['ok', 7] }), 'x.json'),
    ).toThrow(/array of strings/);
  });

  it('rejects a missing whyIncluded rationale', () => {
    expect(() =>
      parseTool(validRawTool({ whyIncluded: '' }), 'x.json'),
    ).toThrow(/whyIncluded/);
  });

  it('rejects a non-boolean verified flag', () => {
    expect(() =>
      parseTool(validRawTool({ verified: 'yes' }), 'x.json'),
    ).toThrow(/verified/);
  });

  it('names the source file in the error', () => {
    expect(() =>
      parseTool(validRawTool({ name: '' }), 'broken.json'),
    ).toThrow(/broken\.json/);
  });
});

describe('getAllTools (real data directory)', () => {
  it('loads every tool without validation errors', () => {
    const tools = getAllTools();
    expect(tools.length).toBeGreaterThan(0);
  });

  it('returns tools sorted by ascending rank', () => {
    const ranks = getAllTools().map((tool) => tool.rank);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it('has unique slugs', () => {
    const slugs = getAllTools().map((tool) => tool.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe('getToolBySlug', () => {
  it('finds an existing tool', () => {
    const first = getAllTools()[0];
    expect(first).toBeDefined();
    expect(getToolBySlug(first!.slug)?.name).toBe(first!.name);
  });

  it('returns undefined for an unknown slug', () => {
    expect(getToolBySlug('does-not-exist')).toBeUndefined();
  });
});

describe('getAllCategories', () => {
  it('returns distinct categories', () => {
    const categories = getAllCategories();
    const ids = categories.map((category) => category.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(categories.length).toBeGreaterThan(0);
  });
});

describe('getToolIconSrc', () => {
  it('falls back to the Google favicon service using the tool domain', () => {
    const tool = parseTool(validRawTool(), 'example-tool.json');
    expect(getToolIconSrc(tool)).toBe(
      'https://www.google.com/s2/favicons?domain=example.com&sz=128',
    );
  });

  it('prefers an explicit logo path when set', () => {
    const tool = parseTool(
      validRawTool({ logo: '/icons/example-tool.png' }),
      'example-tool.json',
    );
    expect(getToolIconSrc(tool)).toBe('/icons/example-tool.png');
  });

  it('withIcon attaches iconSrc without mutating other fields', () => {
    const tool = parseTool(validRawTool(), 'example-tool.json');
    const enriched = withIcon(tool);
    expect(enriched.iconSrc.length).toBeGreaterThan(0);
    expect(enriched.slug).toBe(tool.slug);
  });
});

describe('getRelatedTools', () => {
  it('returns same-category tools excluding the tool itself', () => {
    const first = getAllTools()[0];
    expect(first).toBeDefined();
    const related = getRelatedTools(first!, 3);
    expect(related.length).toBeLessThanOrEqual(3);
    for (const tool of related) {
      expect(tool.slug).not.toBe(first!.slug);
      expect(tool.category.id).toBe(first!.category.id);
    }
  });
});

describe('splitParagraphs', () => {
  it('splits on blank lines and trims', () => {
    expect(splitParagraphs('a\n\n  b  \r\n\r\nc')).toEqual(['a', 'b', 'c']);
  });

  it('drops empty segments', () => {
    expect(splitParagraphs('\n\n\n')).toEqual([]);
  });
});
