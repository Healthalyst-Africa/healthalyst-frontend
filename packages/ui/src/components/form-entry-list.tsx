import type { ReactNode } from "react";
import { DeleteIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { cn } from "@okrenahealth/ui/lib/utilities";

/**
 * The panel behind a list of records someone builds up as they fill a form,
 * such as staff members or branches: each record on its own card, with the
 * actions that add to the list below them.
 */
export function FormEntryList({
  actions,
  children,
  className,
}: {
  /** The controls that add to the list, such as "Add staff". */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-[17px] rounded-card bg-surface-form p-6",
        className
      )}
    >
      {children}
      {actions && <div className="flex flex-wrap gap-[17px]">{actions}</div>}
    </div>
  );
}

/**
 * One record in a `FormEntryList`: its fields on a white card, with a control
 * beside them that removes the whole record. Leave `onRemove` out where the
 * record cannot be removed, such as the only one a form needs.
 */
export function FormEntryCard({
  removeLabel,
  onRemove,
  removePlacement = "middle",
  children,
  className,
}: {
  /**
   * Where the remove control sits beside the card. "middle" suits a card of
   * a line or two; "top" keeps the control in view on a tall card, where the
   * middle of the card is a long way down the page.
   */
  removePlacement?: "middle" | "top";
  children: ReactNode;
  className?: string;
} & (
  | {
      onRemove: () => void;
      /** Names what the control removes, such as "Remove Jane Doe". */
      removeLabel: string;
    }
  | { onRemove?: undefined; removeLabel?: undefined }
)) {
  return (
    <div
      className={cn(
        "flex gap-[17px]",
        removePlacement === "top" ? "items-start" : "items-center"
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-4 rounded-xl border border-surface-form-border bg-card p-4",
          className
        )}
      >
        {children}
      </div>
      {onRemove && (
        <ActionButton
          type="button"
          variant="ghost"
          size="icon"
          aria-label={removeLabel}
          className="shrink-0 text-destructive hover:text-destructive"
          onClick={onRemove}
        >
          <DeleteIcon aria-hidden="true" />
        </ActionButton>
      )}
    </div>
  );
}
