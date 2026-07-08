import type { Metadata } from 'next';
import { site } from '@/lib/site';
import { SubmitForm } from '@/components/submit-form';

export const metadata: Metadata = {
  title: 'Submit an AI Detection Tool',
  description:
    'Submit your AI detector or AI content checker for a free, human review and inclusion in the AIShield directory. No pay-to-rank, no listing fees.',
  alternates: { canonical: '/submit/' },
};

/**
 * Submit page — explains the review bar, then renders the mailto-based form
 * (static export: no backend to POST to; see components/submit-form.tsx).
 */
export default function SubmitPage(): React.JSX.Element {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Submit an AI detection tool to ${site.name}`,
    url: `${site.url}/submit/`,
    description:
      'Submit an AI detector for a free, human review and inclusion in the directory.',
    inLanguage: 'en',
    isPartOf: { '@id': `${site.url}/#website` },
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-14 sm:py-24">
      <script
        type="application/ld+json"
        // Static, build-time data — serialized once, no user input involved.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="text-[32px] font-bold leading-10 tracking-heading text-fg sm:text-[40px] sm:leading-[48px]">
        Submit a tool
      </h1>
      <p className="mt-5 text-[15px] leading-6 text-fg-secondary">
        Every submission is reviewed by hand, and listing is free. The bar:
        the tool must work as described, be publicly accessible, and do
        something the tools already listed don&rsquo;t — or do it notably
        better. Marketing claims (&ldquo;99% accuracy&rdquo;) are fine to
        mention, but they&rsquo;ll be tested, not taken on faith.
      </p>
      <SubmitForm contactEmail={site.contactEmail} />
    </div>
  );
}
