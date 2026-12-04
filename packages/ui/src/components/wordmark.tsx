import type { AnchorHTMLAttributes, ElementType } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";

type WordmarkLinkProperties = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

type WordmarkProperties = {
  /** The name the mark spells, such as the company name. */
  name: string;
  /**
   * `full` writes the whole name. `monogram` shows its initials on a filled
   * square, for tight places such as a collapsed sidebar.
   */
  presentation?: "full" | "monogram";
  size?: "small" | "medium" | "large";
  /** `inverse` is for brand-coloured panels and photographs. */
  tone?: "default" | "inverse";
  /** Where the mark leads. With it, the mark is a link. */
  href?: string;
  /** The link's accessible name, such as "Example Health home". */
  accessibleName?: string;
  /** The app's client-side link, used when `href` is set. */
  linkComponent?: ElementType<WordmarkLinkProperties>;
  className?: string;
};

const FULL_SIZE_CLASSES = {
  small: "text-base",
  medium: "text-2xl",
  large: "text-3xl",
} as const;

const MONOGRAM_SIZE_CLASSES = {
  small: "size-8 rounded-md text-sm",
  medium: "size-11 rounded-lg text-lg",
  large: "size-16 rounded-xl text-2xl",
} as const;

/** The initials of each word, such as "EH" for "Example Health". */
function readInitials(name: string) {
  return name
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

/**
 * A text wordmark in the heading font. It is real text, so it scales and is
 * read correctly; as a link it takes the accessible name it is given.
 */
export function Wordmark({
  name,
  presentation = "full",
  size = "medium",
  tone = "default",
  href,
  accessibleName,
  linkComponent: AppLink = "a",
  className,
}: WordmarkProperties) {
  const mark =
    presentation === "monogram" ? (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center font-serif font-normal leading-none",
          tone === "default"
            ? "bg-primary text-primary-foreground"
            : "bg-card text-primary",
          MONOGRAM_SIZE_CLASSES[size]
        )}
      >
        {readInitials(name)}
      </span>
    ) : (
      <span
        className={cn(
          "whitespace-nowrap font-serif font-normal leading-none",
          tone === "default" ? "text-primary" : "text-primary-foreground",
          FULL_SIZE_CLASSES[size]
        )}
      >
        {name}
      </span>
    );

  if (!href) {
    return (
      <span
        className={cn("inline-flex w-fit items-center", className)}
        aria-label={presentation === "monogram" ? name : undefined}
        role={presentation === "monogram" ? "img" : undefined}
      >
        {mark}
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
      {mark}
    </AppLink>
  );
}

export type { WordmarkLinkProperties, WordmarkProperties };
