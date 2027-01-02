import type { AnchorHTMLAttributes, ElementType } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";

type BrandMarkLinkProperties = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

type BrandMarkProperties = {
  /** The logo file, such as an SVG in the app's `public` folder. */
  source: string;
  /** What the logo stands for, such as "Example Health". */
  name: string;
  /**
   * `small` suits a collapsed sidebar, `medium` a page header, `large` a
   * hero. `fill` stretches the logo to the width of its container, keeping
   * its proportions.
   */
  size?: "small" | "medium" | "large" | "fill";
  /** Where the logo leads. With it, the logo is a link. */
  href?: string;
  /** The link's accessible name, such as "Example Health home". */
  accessibleName?: string;
  /** The app's client-side link, used when `href` is set. */
  linkComponent?: ElementType<BrandMarkLinkProperties>;
  className?: string;
};

const SIZE_CLASSES = {
  small: "h-8",
  medium: "h-10",
  large: "h-12",
  fill: "h-auto w-full",
} as const;

/**
 * The company's logo image, drawn from its own file and never redrawn in
 * code. It is announced once, by its name or, as a link, by the link's
 * accessible name.
 */
export function BrandMark({
  source,
  name,
  size = "medium",
  href,
  accessibleName,
  linkComponent: AppLink = "a",
  className,
}: BrandMarkProperties) {
  const image = (
    <img
      src={source}
      alt={href ? "" : name}
      className={cn("w-auto shrink-0", SIZE_CLASSES[size])}
    />
  );

  if (!href) {
    return (
      <span
        className={cn(
          "inline-flex w-fit items-center",
          size === "fill" && "w-full",
          className
        )}
      >
        {image}
      </span>
    );
  }

  return (
    <AppLink
      href={href}
      aria-label={accessibleName ?? name}
      className={cn(
        "inline-flex w-fit items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className
      )}
    >
      {image}
    </AppLink>
  );
}

export type { BrandMarkLinkProperties, BrandMarkProperties };
