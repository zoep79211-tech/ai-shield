import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAllTools,
  getRelatedTools,
  getToolBySlug,
  splitParagraphs,
  withIcon,
} from '@/lib/tools';
import { site } from '@/lib/site';
import { ToolIcon } from '@/components/tool-icon';
import { ToolCard } from '@/components/tool-card';

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

/** Pre-render every tool page at build time (required for static export). */
export function generateStaticParams(): Array<{ slug: string }> {
  return getAllTools().map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  // "Review / accuracy / pricing" mirrors how people actually search for a
  // specific detector ("gptzero review", "originality ai pricing", …).
  const title = `${tool.name} Review — Accuracy, Pricing & Alternatives`;
  const description = `${tool.name} review: ${tool.tagline} Hands-on tested — real accuracy, pricing (${tool.price}), who it's for, and the best alternatives.`;
  return {
    title,
    description,
    keywords: [
      `${tool.name} review`,
      `${tool.name} accuracy`,
      `${tool.name} pricing`,
      `${tool.name} alternatives`,
      tool.category.name,
      ...tool.tags,
    ],
    alternates: { canonical: `/tools/${tool.slug}/` },
    openGraph: {
      type: 'article',
      title: `${title} — ${site.name}`,
      description,
      url: `/tools/${tool.slug}/`,
      images: [{ url: '/og.png', width: 1200, height: 630, alt: site.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — ${site.name}`,
      description,
    },
  };
}

/**
 * Tool detail page — statically generated from data/tools/<slug>.json.
 * Includes schema.org SoftwareApplication JSON-LD for SEO.
 */
export default async function ToolPage({
  params,
}: ToolPageProps): Promise<React.JSX.Element> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const toolWithIcon = withIcon(tool);
  const paragraphs = splitParagraphs(tool.description);
  const related = getRelatedTools(tool);

  const pageUrl = `${site.url}/tools/${tool.slug}/`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${pageUrl}#software`,
        name: tool.name,
        description: tool.summary,
        url: tool.website,
        applicationCategory: 'UtilitiesApplication',
        applicationSubCategory: tool.category.name,
        operatingSystem: 'Web',
        keywords: tool.tags.join(', '),
        // Only Free listings get a machine-readable price; priced tiers vary
        // and a partial Offer without a numeric price is invalid.
        ...(tool.price === 'Free'
          ? {
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
                availability: 'https://schema.org/InStock',
              },
            }
          : {}),
      },
      {
        '@type': 'WebPage',
        '@id': pageUrl,
        url: pageUrl,
        name: `${tool.name} Review — Accuracy, Pricing & Alternatives`,
        description: tool.tagline,
        inLanguage: 'en',
        isPartOf: { '@id': `${site.url}/#website` },
        datePublished: tool.dateAdded || undefined,
        mainEntity: { '@id': `${pageUrl}#software` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'All tools',
            item: `${site.url}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: tool.name,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <article className="mx-auto max-w-[1200px] px-6 py-14 sm:py-24">
      <script
        type="application/ld+json"
        // Static, build-time data — serialized once, no user input involved.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/"
        className="text-[13px] font-medium text-fg-muted transition-colors duration-200 hover:text-accent-hover"
      >
        ← All tools
      </Link>

      {/* Masthead */}
      <header className="mt-10 max-w-3xl">
        <div className="flex items-center gap-5">
          <ToolIcon src={toolWithIcon.iconSrc} name={tool.name} size={80} />
          <div className="min-w-0">
            <h1 className="text-[32px] font-bold leading-10 tracking-heading text-fg sm:text-[40px] sm:leading-[48px]">
              {tool.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent-soft px-3 py-1 text-[13px] font-medium leading-[18px] text-accent-hover">
                {tool.category.name}
              </span>
              <span className="text-[13px] font-medium uppercase tracking-caps text-fg-muted">
                {tool.price}
              </span>
              {tool.verified && (
                <span className="text-[13px] font-medium text-success">
                  ✓ Verified listing
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="mt-6 text-[17px] leading-7 text-fg-secondary">
          {tool.tagline}
        </p>

        <a
          href={tool.website}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block rounded-[10px] bg-accent px-6 py-3 text-[15px] font-semibold leading-6 text-fg transition-colors duration-200 hover:bg-accent-hover"
        >
          Visit website ↗
        </a>
      </header>

      {/* Full description */}
      <div className="mt-14 max-w-3xl space-y-5 border-t border-edge pt-12">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="text-[15px] leading-6 text-fg-secondary">
            {paragraph}
          </p>
        ))}
      </div>

      {/* Why it's included */}
      <section className="mt-12 max-w-3xl rounded-2xl border border-edge bg-surface p-6 sm:p-8">
        <h2 className="text-[13px] font-medium uppercase tracking-caps text-accent-hover">
          Why it&rsquo;s included
        </h2>
        <p className="mt-3 text-[15px] leading-6 text-fg-secondary">
          {tool.whyIncluded}
        </p>
        {tool.topPickFor.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {tool.topPickFor.map((audience) => (
              <li
                key={audience}
                className="rounded-full border border-edge px-3 py-1 text-[13px] leading-[18px] text-fg-secondary"
              >
                Top pick for {audience}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Related tools */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-edge pt-12">
          <h2 className="text-[28px] font-semibold leading-10 tracking-heading text-fg sm:text-[32px]">
            Related tools
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((relatedTool) => (
              <ToolCard key={relatedTool.slug} tool={relatedTool} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
