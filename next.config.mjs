/**
 * Static-export configuration for GitHub Pages.
 *
 * - `output: 'export'`   → `next build` emits a fully static site into /out
 * - `images.unoptimized` → required for export mode (no image optimization server)
 * - `basePath`           → GitHub Pages project sites are served from /<repo-name>;
 *                          the deploy workflow sets NEXT_PUBLIC_BASE_PATH accordingly.
 *                          Locally it defaults to '' so `next dev` works unchanged.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // A stray lockfile exists in the user home directory; pin the tracing
  // root so Next.js doesn't infer the wrong workspace.
  outputFileTracingRoot: process.cwd(),
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? '',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
