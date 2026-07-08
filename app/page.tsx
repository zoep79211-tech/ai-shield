import type { Metadata } from 'next';
import { getAllCategories, getAllToolsWithIcons } from '@/lib/tools';
import { site } from '@/lib/site';
import { DirectoryExplorer } from '@/components/directory-explorer';

export const metadata: Metadata = {
  title: {
    // Absolute: the homepage targets the head keyword directly instead of
    // the "%s — AIShield" template used by inner pages.
    absolute: `Best AI Detector & AI Tools Directory (${new Date().getFullYear()}) — Free & Paid, Tested | ${site.name}`,
  },
  description: site.description,
  alternates: { canonical: '/' },
};

/**
 * Homepage — statically generated from data/tools/*.json.
 * Hero → search/filter directory (client-side over embedded data) → submit CTA.
 */
export default function HomePage(): React.JSX.Element {
  const tools = getAllToolsWithIcons();
  const categories = getAllCategories();

  // CollectionPage + ItemList: tells search engines this is a ranked
  // directory and gives every tool page a crawlable, ordered mention.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${site.name} — ${site.tagline}`,
    description: site.description,
    url: `${site.url}/`,
    isPartOf: { '@id': `${site.url}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      name: 'AI detectors, checkers, and AI tools, ranked',
      numberOfItems: tools.length,
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: tools.map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: tool.name,
        url: `${site.url}/tools/${tool.slug}/`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Static, build-time data — serialized once, no user input involved.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Directory Grid — compact heading + search live together */}
      <div id="directory" className="mx-auto max-w-[1200px] scroll-mt-16 px-6 py-10 sm:py-14">      
        <DirectoryExplorer tools={tools} categories={categories} />
      </div>
    </>
  );
}
