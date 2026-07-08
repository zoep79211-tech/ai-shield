import type { Metadata } from 'next';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'AIShield privacy policy: what this static site does and does not collect.',
  alternates: { canonical: '/privacy/' },
  robots: { index: false, follow: true },
};

const sectionHeading =
  'mt-10 text-[20px] font-semibold leading-7 tracking-heading text-fg';
const body = 'mt-3 text-[15px] leading-6 text-fg-secondary';

/**
 * Privacy policy — written specifically for this site's actual data
 * practices: fully static, no accounts, no forms that post anywhere,
 * one disclosed third-party request (favicon service).
 */
export default function PrivacyPage(): React.JSX.Element {
  return (
    <article className="mx-auto max-w-3xl px-6 py-14 sm:py-24">
      <h1 className="text-[32px] font-bold leading-10 tracking-heading text-fg sm:text-[40px] sm:leading-[48px]">
        Privacy Policy
      </h1>
      <p className="mt-3 text-[13px] font-medium uppercase tracking-caps text-fg-muted">
        Last updated: 8 July 2026
      </p>

      <h2 className={sectionHeading}>The short version</h2>
      <p className={body}>
        AIShield is a fully static website. It has no user accounts, no
        database, no server-side code, and no advertising. We do not collect,
        store, or process any personal data ourselves.
      </p>

      <h2 className={sectionHeading}>What we don&rsquo;t collect</h2>
      <p className={body}>
        There are no sign-up forms, comment systems, or tracking pixels
        operated by us. The search and filter features on the homepage run
        entirely in your browser — your queries never leave your device. We do
        not currently use any analytics service. If analytics are ever added,
        this policy will be updated first to describe exactly what is
        measured and any cookies involved; today, this site sets no cookies.
      </p>

      <h2 className={sectionHeading}>Third-party requests</h2>
      <p className={body}>
        Two kinds of third-party interaction exist. First, tool logos are
        loaded from Google&rsquo;s public favicon service
        (www.google.com/s2/favicons) when we don&rsquo;t host an icon locally
        — this means your browser makes a request to Google, which can see
        your IP address and the requested domain, subject to Google&rsquo;s
        own privacy policy. Second, the site is hosted on GitHub Pages, and
        GitHub may log standard web-server data (IP addresses, user agents)
        per GitHub&rsquo;s privacy statement.
      </p>

      <h2 className={sectionHeading}>External links</h2>
      <p className={body}>
        Every tool listing links to an external website we do not control.
        Those sites have their own privacy practices — a listing here is not
        an endorsement of how a tool handles your data, and we encourage you
        to review a detector&rsquo;s data-retention policy before pasting
        sensitive text into it.
      </p>

      <h2 className={sectionHeading}>Submissions</h2>
      <p className={body}>
        The submit form composes an email in your own mail client — nothing
        is transmitted through this site. If you email us a submission, we
        use your address only to reply about that submission.
      </p>

      <h2 className={sectionHeading}>Contact</h2>
      <p className={body}>
        Questions about this policy:{' '}
        <a
          href={`mailto:${site.contactEmail}`}
          className="text-accent-hover underline decoration-accent-edge underline-offset-4 transition-colors duration-150 hover:text-accent"
        >
          {site.contactEmail}
        </a>
        .
      </p>
    </article>
  );
}
