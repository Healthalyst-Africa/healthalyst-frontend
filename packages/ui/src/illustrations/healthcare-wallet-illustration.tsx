import {
  ILLUSTRATION_COLOURS,
  ILLUSTRATION_STROKE,
  ILLUSTRATION_SURFACE_STROKE,
} from "./illustration-colours";

/**
 * A wallet in the brand colour with a health card tucked into it and a gold
 * clasp, for paying for care from a digital healthcare wallet. Drawn for
 * Okrena Health in the style of GitLab SVGs (MIT; licence in
 * `illustration-colours.ts`).
 */
export function HealthcareWalletIllustration({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 144 144"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect width="144" height="144" rx="72" fill={ILLUSTRATION_COLOURS.base} />
      <path d="M24 70a48 48 0 0112-28" {...ILLUSTRATION_STROKE} />
      {/* The health card, half in the wallet. */}
      <rect
        x="44"
        y="34"
        width="54"
        height="32"
        rx="4"
        fill={ILLUSTRATION_COLOURS.surface}
      />
      <path
        d="M44 52V38a4 4 0 014-4h46a4 4 0 014 4v4"
        {...ILLUSTRATION_STROKE}
      />
      <path
        d="M71 39v10m-5-5h10"
        {...ILLUSTRATION_STROKE}
        stroke={ILLUSTRATION_COLOURS.primary}
      />
      {/* The wallet. */}
      <rect
        x="32"
        y="54"
        width="80"
        height="52"
        rx="8"
        fill={ILLUSTRATION_COLOURS.primary}
      />
      <path
        d="M112 70v-8a8 8 0 00-8-8H40a8 8 0 00-8 8v36a8 8 0 008 8h64a8 8 0 008-8v-4"
        {...ILLUSTRATION_STROKE}
      />
      <path
        d="M42 96h30"
        {...ILLUSTRATION_SURFACE_STROKE}
        strokeOpacity="0.5"
      />
      {/* The clasp. */}
      <rect
        x="92"
        y="72"
        width="28"
        height="20"
        rx="5"
        fill={ILLUSTRATION_COLOURS.surface}
      />
      <path
        d="M120 80v-3a5 5 0 00-5-5H97a5 5 0 00-5 5v10a5 5 0 005 5h18a5 5 0 005-5"
        {...ILLUSTRATION_STROKE}
      />
      <circle cx="102" cy="82" r="3.5" fill={ILLUSTRATION_COLOURS.accent} />
    </svg>
  );
}
