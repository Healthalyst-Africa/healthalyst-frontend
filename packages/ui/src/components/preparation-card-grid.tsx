import type { ReactNode } from "react";

type PreparationCard = {
  /** What to have ready, such as "Services and price list". */
  title: string;
  /** The detail behind it, such as which numbers or documents are wanted. */
  description: string;
  /**
   * An icon standing for the thing itself, from `@okrenahealth/icons`. The
   * title carries the meaning, so the icon is hidden from assistive
   * technology.
   */
  icon: ReactNode;
};

/**
 * What someone should gather before starting a long form, as a plain list of
 * cards. Nothing here is actionable: it is a reading list, so the cards are
 * not links and take no interaction.
 */
export function PreparationCardGrid({
  cards,
}: {
  cards: readonly PreparationCard[];
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {cards.map((card) => (
        <li
          key={card.title}
          className="flex items-start gap-3.5 rounded-[0.875rem] border border-border bg-background p-4"
        >
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-[0.625rem] border border-border bg-accent text-primary [&>svg]:size-5"
          >
            {card.icon}
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="text-[0.9375rem] font-bold leading-[1.4]">
              {card.title}
            </h3>
            <p className="text-sm leading-[1.55] text-muted-foreground">
              {card.description}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
