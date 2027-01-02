import type { CSSProperties } from "react";
import { cn } from "@okrenahealth/ui/lib/utilities";

/** One colour in the gradient, at a distance from its centre. */
export interface RadiantArcsStop {
  colour: string;
  /** Distance from the centre, as a percentage of the field's size. */
  distance: number;
}

/**
 * Which side of the field the distances are measured against: its width, as
 * on the wide marketing hero, or its longer side, which keeps the rings
 * sweeping right across a tall, narrow panel.
 */
export type RadiantArcsScale = "width" | "longerSide";

const SCALE_UNITS: Record<RadiantArcsScale, string> = {
  width: "cqw",
  longerSide: "cqmax",
};

/**
 * The gap, in percent of the field's width, between the two colours that
 * meet at a ring's edge: wide enough to avoid a jagged edge, narrow enough
 * to read as a crisp ring.
 */
const RING_EDGE_SOFTNESS = 0.15;

/** Builds the gradient's colour stops, each a percentage of the field's size. */
function toColourStops(stops: readonly RadiantArcsStop[], unit: string) {
  return stops
    .map((stop) => `${stop.colour} ${stop.distance}${unit}`)
    .join(", ");
}

/**
 * A brand field lit from below: a glow centred just under the bottom edge,
 * crossed by crisp concentric rings. One radial gradient sized from the
 * field's own width, so it scales to any panel and costs no download.
 * Decorative and hidden from assistive technology; fills its positioned
 * parent.
 *
 * The same artwork as the marketing website's hero. That one also breathes,
 * driven by its animation library; this copy stays still, since nothing here
 * asks the reader to watch it and the library is not a dependency of this
 * repository.
 *
 * `stops` run from the centre outwards. To draw a ring's crisp edge, give
 * two stops at the same `distance` with the inside colour first.
 */
export function RadiantArcsGradient({
  stops,
  centreBelowBottom,
  scale = "width",
  className,
}: {
  stops: readonly RadiantArcsStop[];
  /** How far below the bottom edge the centre sits, in percent of the scale. */
  centreBelowBottom: number;
  scale?: RadiantArcsScale;
  className?: string;
}) {
  const unit = SCALE_UNITS[scale];
  const softenedStops = stops.map((stop, stopIndex) => {
    const previous = stops[stopIndex - 1];
    return previous && previous.distance === stop.distance
      ? { ...stop, distance: stop.distance + RING_EDGE_SOFTNESS }
      : stop;
  });

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 [container-type:size]",
        className
      )}
    >
      <div
        className="absolute inset-0"
        style={
          {
            backgroundImage: `radial-gradient(circle at 50% calc(100% + ${centreBelowBottom}${unit}), ${toColourStops(softenedStops, unit)})`,
          } as CSSProperties
        }
      />
    </div>
  );
}
