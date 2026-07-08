interface ToolIconProps {
  /** Resolved icon URL (local /public path or favicon-service URL). */
  src: string;
  /** Tool name, used for descriptive alt text. */
  name: string;
  /** Rendered box size in px; icon itself is inset slightly. */
  size?: 48 | 80;
}

/**
 * Tool icon in a rounded container with a subtle background, so transparent
 * favicons don't look broken against the card surface.
 *
 * Plain <img> (not next/image): static export runs unoptimized anyway, and
 * the src may be an external favicon-service URL. The URL is resolved at
 * build time by `lib/tools.ts#getToolIconSrc`.
 */
export function ToolIcon({ src, name, size = 48 }: ToolIconProps): React.JSX.Element {
  const inner = size === 80 ? 56 : 32;

  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl border border-edge bg-surface-hover"
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${name} logo`}
        width={inner}
        height={inner}
        loading="lazy"
        className="rounded-md"
      />
    </span>
  );
}
