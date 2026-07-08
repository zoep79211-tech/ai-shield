import type { MetadataRoute } from 'next';
import { getAllTools } from '@/lib/tools';
import { site } from '@/lib/site';

// Static export: sitemap.xml is generated once at build time.
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${site.url}/about/`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${site.url}/submit/`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${site.url}/privacy/`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  const toolRoutes: MetadataRoute.Sitemap = getAllTools().map((tool) => ({
    url: `${site.url}/tools/${tool.slug}/`,
    changeFrequency: 'monthly',
    priority: 0.8,
    lastModified: tool.dateAdded !== '' ? new Date(tool.dateAdded) : undefined,
  }));

  return [...staticRoutes, ...toolRoutes];
}
