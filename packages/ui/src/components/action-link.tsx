import type { AnchorHTMLAttributes, ElementType, ReactNode } from "react";
import {
  actionAppearance,
  type ActionSize,
  type ActionVariant,
} from "@okrenahealth/ui/components/action-button";
import { cn } from "@okrenahealth/ui/lib/utilities";

type ActionLinkAnchorProperties = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

type ActionLinkProperties = ActionLinkAnchorProperties & {
  href: string;
  variant?: ActionVariant;
  size?: ActionSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** The application's link component, such as the framework's client-side link. */
  linkComponent?: ElementType<ActionLinkAnchorProperties>;
  children: ReactNode;
};

/**
 * A link that looks like an action, for a destination rather than a command:
 * somewhere to go, not something to do. It wears the same shape as
 * `ActionButton` so a page can sit the two side by side, which is why a
 * button is never wrapped in an anchor to get this.
 */
export function ActionLink({
  href,
  variant,
  size,
  leadingIcon,
  trailingIcon,
  linkComponent: Link = "a",
  className,
  children,
  ...anchorProperties
}: ActionLinkProperties) {
  return (
    <Link
      {...anchorProperties}
      href={href}
      className={cn(actionAppearance({ variant, size }), className)}
    >
      {leadingIcon && (
        <span aria-hidden="true" data-icon="inline-start">
          {leadingIcon}
        </span>
      )}
      {children}
      {trailingIcon && (
        <span aria-hidden="true" data-icon="inline-end">
          {trailingIcon}
        </span>
      )}
    </Link>
  );
}
