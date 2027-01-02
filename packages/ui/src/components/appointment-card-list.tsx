import type { AnchorHTMLAttributes, ElementType } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";
import { ActionLink } from "@okrenahealth/ui/components/action-link";
import { StatusLabel } from "@okrenahealth/ui/components/status-label";
import { Avatar, AvatarFallback } from "@okrenahealth/ui/primitives/avatar";
import { Skeleton } from "@okrenahealth/ui/primitives/skeleton";
import type {
  StatusIcon,
  StatusPresentation,
} from "@okrenahealth/ui/types/status-tone";

/** A labelled fact shown in the card's two-column block. */
type AppointmentCardDetail = {
  label: string;
  /** "Not assigned" and the like are still values; never leave this empty. */
  value: string;
};

type AppointmentCardItem = {
  id: string;
  /** Already written for reading, such as "10:30 am". */
  time: string;
  status: StatusPresentation;
  name: string;
  /** The patient number, or what stands in for one until they have it. */
  reference: string;
  details: readonly AppointmentCardDetail[];
  footnote?: { icon: StatusIcon; text: string };
  /** Where the reader goes to act on this appointment. */
  action?: { label: string; href: string };
  /**
   * Marks a card that is waiting on somebody, which the design tints and
   * outlines so it is picked out of the column.
   */
  needsAttention?: boolean;
};

const LOADING_CARD_IDENTIFIERS = ["first", "second", "third"] as const;

/** The first letter of the first and last words, for the avatar disc. */
function readInitials(name: string): string {
  const words = name.trim().split(/\s+/u).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

/**
 * A column of appointments, each with its time, who it is for, who is seeing
 * them and the one action the reader can take on it.
 */
export function AppointmentCardList({
  accessibleLabel,
  items,
  isLoading = false,
  clockIcon: ClockIcon,
  actionIcon: ActionIcon,
  linkComponent,
}: {
  accessibleLabel: string;
  items: readonly AppointmentCardItem[];
  isLoading?: boolean;
  clockIcon: StatusIcon;
  /** Sits at the end of each action, pointing at where it leads. */
  actionIcon: StatusIcon;
  /** The application's link component, such as the framework's own link. */
  linkComponent?: ElementType<
    AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
  >;
}) {
  if (isLoading) {
    return (
      <ul aria-busy="true" className="flex flex-col gap-3">
        <li className="sr-only">Loading</li>
        {LOADING_CARD_IDENTIFIERS.map((identifier) => (
          <li key={identifier} aria-hidden="true">
            <Skeleton className="h-44 w-full rounded-tile motion-reduce:animate-none" />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul aria-label={accessibleLabel} className="flex flex-col gap-3">
      {items.map((item) => (
        <li
          key={item.id}
          className={cn(
            "flex flex-col gap-3 rounded-tile border p-4",
            item.needsAttention
              ? "border-status-highlight/40 bg-status-soft-highlight"
              : "border-border bg-card"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-body font-semibold">
              <ClockIcon aria-hidden="true" className="size-4 shrink-0" />
              {item.time}
            </p>
            <StatusLabel {...item.status} />
          </div>

          <div className="flex items-center gap-2.5">
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className="text-support font-semibold">
                {readInitials(item.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-body font-semibold">{item.name}</p>
              <p className="truncate text-support text-muted-foreground">
                {item.reference}
              </p>
            </div>
          </div>

          {item.details.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
              {item.details.map((detail) => (
                <div key={detail.label} className="min-w-0">
                  <dt className="truncate text-support text-muted-foreground">
                    {detail.label}
                  </dt>
                  <dd className="truncate text-support font-medium">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {item.footnote && (
            <p className="flex items-center gap-1.5 text-support text-muted-foreground">
              <item.footnote.icon
                aria-hidden="true"
                className="size-3.5 shrink-0"
              />
              {item.footnote.text}
            </p>
          )}

          {item.action && (
            <ActionLink
              href={item.action.href}
              variant="outline"
              linkComponent={linkComponent}
              className="w-full"
              trailingIcon={<ActionIcon aria-hidden="true" />}
            >
              {item.action.label}
            </ActionLink>
          )}
        </li>
      ))}
    </ul>
  );
}

export type { AppointmentCardDetail, AppointmentCardItem };
