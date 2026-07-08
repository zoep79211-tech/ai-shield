# Architecture

Single source of truth for this project's structure, layering, and conventions. Changes to the architecture must be reflected in this document in the same commit.

## System overview

A **fully static, data-driven directory website** built with Next.js. There is no backend, no database, no API routes, and no SSR (server-side rendering). All content is sourced from local JSON files and every page is generated once at build time.

```
data/tools/*.json  →  lib/tools.ts (load + validate)  →  app/* (SSG)  →  out/ (static HTML)
                                                                ↓
                                                    Deploy to GitHub Pages
```

The build fails if any data is malformed — validation is strict, errors are descriptive.

## Layers

| Layer        | Location         | Responsibility                                                |
|--------------|------------------|---------------------------------------------------------------|
| **Data**     | `data/tools/`    | One JSON file per tool; filename = slug. Single source of truth. |
| **Shared**   | `lib/`           | Types, data access, validation. **Server-only** (uses `node:fs`). |
| **UI**       | `components/`    | React presentation layer. Pure components: props in, markup out. One client component: `DirectoryExplorer` (search + filter). |
| **Pages**    | `app/`           | Next.js routes. Consume `lib/tools.ts`, compose UI components, pass typed props. Dynamic routes use `generateStaticParams`. |

**Dependency flow:** `app → components → lib/types`; `app → lib/tools`. Never reverse. Components never import from `lib/tools` — stays them client-safe.

## Key files & modules

### Data layer

- **`lib/types.ts`** — `Tool`, `ToolCategory`, `ToolWithIcon` interfaces. Every consumer of tool data types against this contract.
- **`lib/tools.ts`** — Data access + validation:
  - `getAllTools()` → all tools, rank-sorted, malformed data fails build
  - `getToolBySlug(slug)` → single tool by slug
  - `getAllCategories()` → distinct categories in order
  - `getToolIconSrc(tool)` → resolve icon URL (local file → favicon service)
  - `withIcon(tool)` → attach resolved icon to tool
  - `getAllToolsWithIcons()` → all tools with icons resolved
  - `getRelatedTools(tool, limit)` → same-category tools, excluding self
  - `splitParagraphs(text)` → split long descriptions into paragraphs
  - `parseTool(raw, sourceFile)` → strict validation; throws with file + field if invalid
  
  **Why validation is strict:** A bad tool entry silently breaks pages. Instead, the build fails loudly with the exact file and field, so contributors see the error immediately.

- **`lib/site.ts`** — Site-wide constants (name, URL, contact email). Single source for metadata, footer, submit form.

### UI components

- **`components/tool-card.tsx`** — Card component: icon, name, tagline, badges. Entire card is one link. Hover state lifts & tints border.
- **`components/tool-icon.tsx`** — Icon renderer in a rounded container (48×48 or 80×80). Uses favicon-service fallback.
- **`components/directory-explorer.tsx`** — **Client component.** Search + category filter (runs in browser, no server). Card entrance fade-up on scroll (IntersectionObserver). Receives pre-rendered tools + categories from the page.
- **`components/site-header.tsx`** — Sticky header with logo + nav links.
- **`components/site-footer.tsx`** — Footer with site info, nav, category quick-links, copyright.
- **`components/submit-form.tsx`** — **Client component.** Tool submission form. Static export = no backend, so form composes a pre-filled `mailto:` link and opens the user's mail client.

### Pages

- **`app/page.tsx`** — Homepage. Compact `<h1>` + tagline directly above `<DirectoryExplorer>` (client-side search grid) — no separate hero section.
- **`app/tools/[slug]/page.tsx`** — Dynamic tool detail page. Full description, "why it's included" section, related tools grid, JSON-LD schema.org metadata.
- **`app/about/page.tsx`** — Editorial about-page copy (plain static content).
- **`app/privacy/page.tsx`** — Privacy policy, tailored to the site's actual practices (static site, favicon service, no analytics today).
- **`app/submit/page.tsx`** — Submit tool page with instructions + `<SubmitForm>`.
- **`app/sitemap.ts`** — Auto-generated `sitemap.xml`: static routes + all dynamic tool routes.
- **`app/robots.ts`** — Auto-generated `robots.txt`: allow all, point to sitemap.
- **`app/not-found.tsx`** — 404 fallback (exported as `/out/404.html`).
- **`app/layout.tsx`** — Root layout. Fonts, globals metadata, header/footer.
- **`app/globals.css`** — Design tokens via Tailwind v4 `@theme`.

### Config & build

- **`next.config.mjs`** — `output: 'export'`, `images.unoptimized`, `basePath` from env (set by CI for GitHub Pages project sites).
- **`tsconfig.json`** — Strict TypeScript (`noUncheckedIndexedAccess`, `strict: true`, no `any`).
- **`postcss.config.mjs`** — Tailwind v4 PostCSS integration.
- **`vitest.config.ts`** — Unit test runner config.
- **`package.json`** — Scripts: `dev`, `build`, `test`, `start`.

### Tests

- **`lib/tools.test.ts`** — unit tests covering:
  - Data validation (parsing, type checking, URL validation, etc.)
  - Data access (getAllTools, getToolBySlug, categories, related tools)
  - Icon resolution
  - Text splitting (paragraphs)
  - Real data integrity (no duplicates, all categories present)

### One-time scripts

- **`scripts/migrate-content.mjs`** — Migrated legacy Markdown content to JSON (run once; kept for reference).
- **`scripts/patch-tool-content.mjs`** — Added `whyIncluded` rationales and `verified` flags (run once; kept for reference).

## Design system

**Colors** (exact tokens, no default Tailwind palette):

```css
--color-base: #0b0d12           /* Primary background */
--color-surface: #14161d        /* Card surface */
--color-surface-hover: #1b1e27  /* Card hover state */
--color-edge: #2a2d38           /* Borders, hairlines */

--color-accent: #6c5ce7         /* Refined violet, used sparingly */
--color-accent-hover: #8377ef
--color-accent-soft: rgb(108 92 231 / 0.12)

--color-fg: #f4f4f6             /* Primary text */
--color-fg-secondary: #9ca0ae   /* Secondary text */
--color-fg-muted: #6b6f7d       /* Muted text */
--color-success: #34d399        /* Verified badge */
```

**Typography:**

- Body font: Inter (self-hosted via `next/font`, no FOUT)
- Display font: Lexend (self-hosted via `next/font`), reserved for large headings via the `font-display` utility
- Body: 15px, line-height 24px, weight 400
- Labels: 13px, weight 500, uppercase, letter-spacing 0.04em
- Headlines: 16–48px, weight 600–700, letter-spacing -0.02em

**Spacing & radius:**

- Border radius: cards = 16px, controls = 10px, pills = 999px
- Card padding: 16–24px (compact → generous)
- Grid gap: 16px
- Max content width: 1200px, centered with 24px side padding

**Motion:**

- All interactive transitions: 150–200ms ease
- Card hover: -4px lift, border tint to accent, surface shift
- Card entrance: fade-up on scroll (IntersectionObserver, not animation library)
- Reduced motion: honored (transitions disabled)

## Data format & validation

### Tool JSON structure

```json
{
  "slug": "kebab-case-unique-id",
  "name": "Display Name",
  "tagline": "One-line hook shown on cards (max ~80 chars).",
  "summary": "Short paragraph for metadata/About view.",
  "description": "Long-form review. Paragraphs separated by blank lines.\n\nSecond paragraph.",
  "website": "https://example.com",
  "category": { "id": "ai-detection", "name": "AI Detection" },
  "price": "Free",
  "featured": false,
  "verified": false,
  "rank": 1,
  "tags": ["free", "no-signup", "sentence-level"],
  "topPickFor": ["Educators", "Publishers"],
  "whyIncluded": "Editorial rationale shown on the detail page.",
  "dateAdded": "2026-07-08",
  "emoji": "🔍",
  "logo": null
}
```

### Validation rules (in `parseTool`)

- `slug`: Required, non-empty, kebab-case (lowercase, digits, hyphens only)
- `name`: Required, non-empty
- `tagline`: Required, non-empty
- `summary`: Required (may be empty string, but field must exist)
- `description`: Required (may be empty string)
- `website`: Required, non-empty, valid absolute URL (http or https)
- `category`: Object with `id` (non-empty) and `name` (non-empty)
- `price`: Required, non-empty
- `featured`: Boolean
- `verified`: Boolean
- `rank`: Finite number
- `tags`: Array of strings
- `topPickFor`: Array of strings
- `whyIncluded`: Required, non-empty
- `dateAdded`: String (may be empty)
- `emoji`: Required, non-empty
- `logo`: String path or `null`

**Validation failure:** If any field is invalid, `parseTool` throws an error with the source file and failing field. The build fails with this error, and the contributor sees exactly what's wrong.

## Conventions

- **Naming:** camelCase functions/variables, PascalCase components, kebab-case files
- **Typing:** Strict TypeScript (`noUncheckedIndexedAccess`, `strict: true`). Raw JSON is `unknown` until validated. All function parameters and returns are fully typed.
- **Error handling:** Data layer throws descriptive errors (file + field + expected type). Pages use `notFound()` for missing tools.
- **Comments:** Minimal. Only WHY is non-obvious (hidden constraint, subtle invariant, specific workaround). Never document WHAT (well-named identifiers do that).
- **Testing:** Every `lib/` module has matching `lib/*.test.ts`. Tests validate contracts, not implementation.

## Static export constraints & workarounds

| Need             | Static export constraint         | Workaround                           |
|------------------|----------------------------------|--------------------------------------|
| Search           | No query param routes            | Client-side filtering in `DirectoryExplorer` |
| Form submission  | No API routes                    | `mailto:` link in `<SubmitForm>` opens user's mail client |
| Dynamic content  | Build-time only                  | `generateStaticParams` pre-renders all tool pages |
| Image optimiz.   | No Image Optimization Server     | `images.unoptimized: true`; plain `<img>` tags |
| Analytics        | No backend                       | None today; if added, use client-side script (e.g., GA); disclose in privacy policy |

## Deployment

Workflow: `.github/workflows/deploy.yml`

1. **Trigger:** Push to `main` or manual dispatch
2. **Steps:**
   - Check out repo
   - Install Node 22
   - Derive `basePath` from repo name (project sites get `/<repo-name>`, user/org sites get `/`)
   - `npm ci` (install deps)
   - `npm test` (unit tests; fail build if any test fails)
   - `npm run build` (Next.js static export; fail build if TypeScript or data validation errors)
   - Upload `out/` as GitHub Pages artifact
   - Deploy to GitHub Pages

3. **One-time setup:** Repo Settings → Pages → Source → **GitHub Actions**

## Future: when to break architecture

- **Adding a backend:** Remove `output: 'export'`, add API routes, add a database layer. Major refactor.
- **Moving data to a headless CMS:** Keep static export, but fetch data from CMS at build time instead of reading local files.
- **Adding rich-text content:** Keep JSON, but use a Markdown parser to render `description` + `whyIncluded` as HTML instead of plain text.
- **Analytics:** Add a client-side script (Plausible, Fathom, etc.; privacy-respecting). Update privacy policy.
- **Advanced search:** Keep `DirectoryExplorer` client-side, or move to a third-party search service (Algolia, etc.) at build time.

The architecture is designed to remain simple and maintainable; respect the layers, and the codebase will scale.
