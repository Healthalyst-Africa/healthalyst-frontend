import type { ReactNode } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";
import { Card, CardContent } from "@okrenahealth/ui/primitives/card";
import { Skeleton } from "@okrenahealth/ui/primitives/skeleton";
import type { StatusTone } from "@okrenahealth/ui/types/status-tone";

/** The soft disc behind a metric's icon, one tint for each tone. */
const ICON_TONE_CLASS_NAMES = {
  neutral: "bg-status-soft-neutral text-status-neutral",
  information: "bg-status-soft-information text-status-information",
  warning: "bg-status-soft-warning text-status-warning",
  highlight: "bg-status-soft-highlight text-status-highlight",
  positive: "bg-status-soft-positive text-status-positive",
  negative: "bg-status-soft-negative text-status-negative",
} as const satisfies Record<StatusTone, string>;

type MetricSummaryItem = {
  label: string;
  value: number | string;
  icon?: ReactNode;
  /** Tints the icon's disc. Metrics with nothing to signal stay neutral. */
  tone?: StatusTone;
  /**
   * One short line under the figure that says what it is made of, such as
   * "5 checked in today". Pass a fragment to colour part of it.
   */
  detail?: ReactNode;
};

export function MetricSummary({
  items,
  isLoading = false,
}: {
  items: readonly MetricSummaryItem[];
  isLoading?: boolean;
}) {
  return (
    <div
      // Two across on phones, so four metrics take two rows, not four.
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
      aria-busy={isLoading || undefined}
    >
      {items.map((item) => (
        <Card
          key={item.label}
          // The design's tile: a plain white card, 10 px corners, no
          // shadow and no border, 136 px tall including its padding.
          className="min-h-[8.5rem] rounded-tile border-0 shadow-none"
        >
          <CardContent className="h-full p-5">
            <dl className="flex h-full flex-col gap-3">
              <dt className="flex items-start justify-between gap-3 text-body font-semibold">
                {item.label}
                {item.icon && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
                      ICON_TONE_CLASS_NAMES[item.tone ?? "neutral"]
                    )}
                  >
                    {item.icon}
                  </span>
                )}
              </dt>
              <dd className="mt-auto flex flex-col gap-1">
                <span className="text-figure font-bold tabular-nums">
                  {isLoading ? (
                    <>
                      <span className="sr-only">Loading</span>
                      <Skeleton
                        className="h-8 w-12 motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                    </>
                  ) : (
                    item.value
                  )}
                </span>
                {item.detail && !isLoading && (
                  <span className="text-support text-muted-foreground">
                    {item.detail}
                  </span>
                )}
              </dd>
            </dl>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
