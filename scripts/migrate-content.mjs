#!/usr/bin/env node
/**
 * migrate-content.mjs — one-time migration of the legacy content pipeline.
 *
 * Reads   content/tools/*.md  (YAML front-matter + markdown body)
 * Writes  data/tools/<slug>.json (camelCase, matches the `Tool` type in lib/types.ts)
 *
 * Run: node scripts/migrate-content.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const srcDir = path.join(root, 'content', 'tools');
const outDir = path.join(root, 'data', 'tools');

/** Minimal front-matter parser (same grammar the legacy build.js supported). */
function parseMd(src) {
  const match = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return null;
  const meta = {};
  for (const line of match[1].split('\n')) {
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    let val = line.slice(colon + 1).trim();
    if (!key) continue;
    if (/^['"].*['"]$/.test(val)) { meta[key] = val.slice(1, -1); continue; }
    if (val.startsWith('[') && val.endsWith(']')) {
      meta[key] = val.slice(1, -1).split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
      continue;
    }
    if (val === 'true') { meta[key] = true; continue; }
    if (val === 'false') { meta[key] = false; continue; }
    if (/^\d+(\.\d+)?$/.test(val)) { meta[key] = Number(val); continue; }
    meta[key] = val;
  }
  return { meta, body: match[2].trim() };
}

const emojiMap = {
  gptzero: '🧠', 'originality-ai': '✅', 'winston-ai': '🛡️', 'turnitin-ai': '🎓',
  copyleaks: '🔎', zerogpt: '🆓', contentatscale: '📝', 'passed-ai': '🏫',
  'sapling-ai': '🌱', 'quillbotai-pro': '🪶', crossplag: '🌐', 'openai-classifier': '🤖',
};

fs.mkdirSync(outDir, { recursive: true });
const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.md')).sort();
let written = 0;

for (const file of files) {
  const parsed = parseMd(fs.readFileSync(path.join(srcDir, file), 'utf8'));
  if (!parsed) {
    console.warn(`skipped ${file}: no front-matter`);
    continue;
  }
  const { meta, body } = parsed;
  const slug = meta.slug || file.replace(/\.md$/, '');
  const tool = {
    slug,
    name: meta.name || meta.title || slug,
    tagline: meta.subtitle || (meta.description ? `${meta.description.split('.')[0].trim()}.` : ''),
    summary: meta.description || '',
    description: body,
    website: meta.website || '',
    category: {
      id: meta.category || 'ai-detection',
      name: meta.category_name || 'AI Detection',
    },
    price: meta.price || 'Free',
    featured: meta.featured === true,
    rank: meta.rank != null ? Number(meta.rank) : 99,
    tags: Array.isArray(meta.tags) ? meta.tags : [],
    topPickFor: Array.isArray(meta.top_pick_for) ? meta.top_pick_for : [],
    dateAdded: meta.date || '',
    emoji: emojiMap[slug] || '🔧',
    logo: null,
  };
  fs.writeFileSync(path.join(outDir, `${slug}.json`), `${JSON.stringify(tool, null, 2)}\n`, 'utf8');
  written += 1;
}

console.log(`wrote ${written} JSON files to data/tools/`);
