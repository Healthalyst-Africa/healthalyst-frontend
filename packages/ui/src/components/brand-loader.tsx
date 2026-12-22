import type { CSSProperties } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";

type BrandLoaderProperties = {
  /** The brand mark in its own colours, such as an SVG with a transparent background. */
  markSource: string;
  /** Announced to assistive technology; never shown. */
  label?: string;
  /** `screen` fills the viewport for page loads; `inline` sits in content. */
  presentation?: "screen" | "inline";
  className?: string;
};

/**
 * An animated brand mark for loading states. The mark rises into view in its
 * own colours over a faint copy of itself, then drains away in a loop, with a
 * soft gold halo; reduced motion shows it still.
 */
export function BrandLoader({
  markSource,
  label = "Loading",
  presentation = "screen",
  className,
}: BrandLoaderProperties) {
  const markImage: CSSProperties = {
    backgroundImage: `url(${markSource})`,
    backgroundSize: "contain",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center",
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-center motion-safe:animate-brand-appear",
        presentation === "screen" && "min-h-dvh w-full bg-card",
        presentation === "inline" && "py-16",
        className
      )}
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="relative size-20">
        <span className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,oklch(var(--brand-gold)/0.35),transparent_70%)] motion-safe:animate-brand-halo motion-reduce:hidden" />
        <span
          className="absolute inset-0 opacity-20 motion-reduce:hidden"
          style={markImage}
        />
        <span
          className="absolute inset-0 motion-safe:animate-brand-fill"
          style={markImage}
        />
      </span>
    </div>
  );
}

export type { BrandLoaderProperties };
