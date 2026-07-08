import type { Metadata } from 'next';
import Link from 'next/link';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About — How We Test AI Detectors',
  description: `How ${site.name} tests and reviews AI detection tools: hands-on accuracy checks, no paid placements, no affiliate links, no pay-to-rank ordering.`,
  alternates: { canonical: '/about/' },
};

/**
 * About page — static editorial copy explaining the directory's purpose
 * and review standards.
 */
export default function AboutPage(): React.JSX.Element {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `About ${site.name}`,
    url: `${site.url}/about/`,
    description: `How ${site.name} tests and reviews AI detection tools.`,
    inLanguage: 'en',
    isPartOf: { '@id': `${site.url}/#website` },
    mainEntity: { '@id': `${site.url}/#organization` },
  };

  return (
    <article className="mx-auto max-w-3xl px-6 py-14 sm:py-24">
      <script
        type="application/ld+json"
        // Static, build-time data — serialized once, no user input involved.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="text-[32px] font-bold leading-10 tracking-heading text-fg sm:text-[40px] sm:leading-[48px]">
        About AIShield
      </h1>

      <div className="mt-8 space-y-5 text-[15px] leading-6 text-fg-secondary">
        <p>
          I started AIShield because researching AI detection tools was
          genuinely frustrating. Every vendor claims 99% accuracy, every
          listicle is affiliate-driven, and almost nobody tells you the thing
          that actually matters: which tool fits <em>your</em> situation — a
          teacher grading essays has completely different needs from an agency
          vetting a hundred articles a week.
        </p>
        <p>
          Every tool listed here has been used by hand. Each review covers
          what the tool actually does, what it costs, who it&rsquo;s built
          for, and — importantly — where it falls short. Every listing
          includes a &ldquo;why it&rsquo;s included&rdquo; note, so the
          selection criteria are never a mystery. There are no paid
          placements, no affiliate links, and no pay-to-rank ordering. If a
          tool is ranked first, it&rsquo;s because I think it deserves to be.
        </p>
        <p>
          One editorial position worth stating plainly: no AI detector is
          infallible. False positives are real and they harm real people —
          non-native English speakers most of all. Treat any detection score
          as one signal among several, never as proof.
        </p>
        <p>
          Built something that belongs here?{' '}
          <Link
            href="/submit/"
            className="text-accent-hover underline decoration-accent-edge underline-offset-4 transition-colors duration-150 hover:text-accent"
          >
            Submit your tool
          </Link>{' '}
          — every submission gets a human review.
        </p>
      </div>
    </article>
  );
}
