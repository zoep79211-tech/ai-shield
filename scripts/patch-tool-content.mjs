#!/usr/bin/env node
/**
 * patch-tool-content.mjs — one-time data migration.
 * Adds `whyIncluded` (editorial rationale shown on detail pages) and
 * `verified` (badge flag) to every data/tools/*.json file.
 *
 * Run: node scripts/patch-tool-content.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dir = path.join(root, 'data', 'tools');

const whyIncluded = {
  'quillbotai-pro':
    'It removes every barrier that keeps people from actually checking a document: no account, no scan limits, no cost. Sentence-level highlighting and a zero data retention policy make it the fastest first pass in this list — though its accuracy claims have not yet been independently audited, which we note in the review.',
  gptzero:
    'GPTZero effectively defined the education side of this category. The class dashboard, Canvas and Google Classroom integrations, and published guidance on false positives make it the reference point every other education-focused detector is measured against.',
  'originality-ai':
    'For publishers and SEO agencies, combined AI + plagiarism scanning with bulk URL support is a genuinely different workflow from paste-one-document tools. Credits-based pricing without a forced subscription is rare in this market and worth highlighting.',
  'winston-ai':
    'Winston pairs one of the highest claimed accuracy rates in the category with practical features agencies actually use — document upload, multi-language support, and an API. It earns its place as the strongest paid all-rounder for content teams.',
  'turnitin-ai':
    'For most universities the question is not which detector to buy but whether the one already embedded in their workflow is good enough. Turnitin’s AI detection lives inside the plagiarism platform 16,000+ institutions already use, so it belongs in any honest comparison.',
  copyleaks:
    'Coverage of 100+ languages, LMS integrations, and a full REST API make Copyleaks the most complete option for organisations that need detection at infrastructure level rather than as a paste-in tool.',
  zerogpt:
    'ZeroGPT is the quickest zero-friction spot check available: paste, scan, done, no registration. Accuracy is less consistent than the leaders, but as a free second opinion it earns its slot.',
  contentatscale:
    'The paragraph-by-paragraph breakdown and readability grade fit how content marketers actually review drafts before publication. It is one of the few free detectors built around an editorial workflow rather than an academic one.',
  'passed-ai':
    'Most detectors fail against paraphrased or "humanized" AI text. Passed.ai specialises in exactly that gap, which makes it worth knowing about even if it is not your primary tool.',
  'sapling-ai':
    'Sapling is the only detector in this list that runs inside CRM platforms like Salesforce and Zendesk, catching AI-generated customer communications in real time. A niche use case, but no other tool covers it.',
  crossplag:
    'Cross-language plagiarism analysis combined with AI detection in a single submission is unique to Crossplag, and directly useful for multilingual academic institutions.',
  'openai-classifier':
    'Included for completeness and history: it is the detector built by the company behind ChatGPT, and its own documented limitations are a useful calibration for how much to trust any AI detection score.',
};

const verified = new Set([
  'quillbotai-pro',
  'gptzero',
  'originality-ai',
  'turnitin-ai',
  'copyleaks',
  'winston-ai',
]);

let patched = 0;
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const fullPath = path.join(dir, file);
  const tool = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const rationale = whyIncluded[tool.slug];
  if (!rationale) {
    console.warn(`no whyIncluded copy for ${tool.slug} — skipped`);
    continue;
  }
  tool.whyIncluded = rationale;
  tool.verified = verified.has(tool.slug);
  fs.writeFileSync(fullPath, `${JSON.stringify(tool, null, 2)}\n`, 'utf8');
  patched += 1;
}
console.log(`patched ${patched} tool files`);
