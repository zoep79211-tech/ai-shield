import Link from 'next/link';

/** 404 page — exported as out/404.html, which GitHub Pages serves natively. */
export default function NotFound(): React.JSX.Element {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start px-6 py-32">
      <p className="text-[13px] font-medium uppercase tracking-caps text-accent-hover">
        404
      </p>
      <h1 className="mt-4 text-[32px] font-bold leading-10 tracking-heading text-fg">
        This page doesn&rsquo;t exist.
      </h1>
      <Link
        href="/"
        className="mt-8 text-[15px] leading-6 text-fg-secondary transition-colors duration-200 hover:text-accent-hover"
      >
        ← Back to the directory
      </Link>
    </div>
  );
}
