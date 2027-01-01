"use client";

import type { ReactNode } from "react";
import { HintText } from "@okrenahealth/ui/components/hint-text";
import {
  FieldError,
  FieldLegend,
  FieldSet,
} from "@okrenahealth/ui/primitives/field";
import {
  RadioGroup,
  RadioGroupItem,
} from "@okrenahealth/ui/primitives/radio-group";
import { FieldLabelText } from "@okrenahealth/ui/components/forms/field-label-text";
import { cn } from "@okrenahealth/ui/lib/utilities";
import type { StatusTone } from "@okrenahealth/ui/types/status-tone";

type ChoiceCardOption = {
  value: string;
  label: string;
  description?: ReactNode;
  /** Colours the chosen card's edge, such as `negative` for an emergency. */
  tone?: StatusTone;
  disabled?: boolean;
  /** Shown under the description, such as why the option is unavailable. */
  note?: ReactNode;
};

type ChoiceCardGroupProperties = {
  id: string;
  legend: string;
  description?: ReactNode;
  options: readonly ChoiceCardOption[];
  value: string;
  onValueChange: (value: string) => void;
  error?: string;
  /** Marks the group with an asterisk and announces it as required. */
  required?: boolean;
  /** Cards side by side from tablet width, or always stacked. */
  layout?: "columns" | "stack";
  /**
   * For long lists, such as search results: stacked cards beyond this many
   * scroll inside their own box instead of stretching the page or dialog.
   */
  maximumVisibleOptions?: number;
  className?: string;
};

/** A stacked card with a label and one line of description, and its gap. */
const STACKED_CARD_HEIGHT_REM = 4.75;
const CARD_GAP_REM = 0.75;

/**
 * An ordinary choice is marked in the brand's own colour, as the radio
 * inside it already is. A tone is for an option that carries a meaning of
 * its own, such as a warning or a negative outcome.
 */
const CHOSEN_CLASS_NAME = "has-[[data-state=checked]]:border-primary";

const CHOSEN_TONE_CLASS_NAMES: Record<StatusTone, string> = {
  neutral: "has-[[data-state=checked]]:border-status-neutral",
  information: "has-[[data-state=checked]]:border-status-information",
  warning:
    "has-[[data-state=checked]]:border-status-warning has-[[data-state=checked]]:bg-alert-warning-surface",
  highlight: "has-[[data-state=checked]]:border-status-highlight",
  positive:
    "has-[[data-state=checked]]:border-status-positive has-[[data-state=checked]]:bg-alert-success-surface",
  negative:
    "has-[[data-state=checked]]:border-status-negative has-[[data-state=checked]]:bg-alert-error-surface",
};

/**
 * One choice from a few options shown as cards with a label and description,
 * such as a priority. Arrow keys move between the options.
 */
export function ChoiceCardGroup({
  id,
  legend,
  description,
  options,
  value,
  onValueChange,
  error,
  required = false,
  layout = "columns",
  maximumVisibleOptions,
  className,
}: ChoiceCardGroupProperties) {
  const descriptionIdentifier = description ? `${id}-description` : "";
  const scrolls =
    maximumVisibleOptions !== undefined &&
    options.length > maximumVisibleOptions;
  const errorIdentifier = error ? `${id}-error` : "";

  return (
    <FieldSet className={cn("gap-3", className)} data-invalid={Boolean(error)}>
      {/* A group's legend is the size of the field labels beside it and
          heavier than them, so the group it opens is easy to pick out. */}
      <FieldLegend variant="legend" className="mb-0 font-semibold">
        <FieldLabelText label={legend} required={required} announceRequired />
      </FieldLegend>
      {description && (
        <HintText id={descriptionIdentifier}>{description}</HintText>
      )}
      <RadioGroup
        id={id}
        value={value}
        onValueChange={onValueChange}
        aria-invalid={Boolean(error) || undefined}
        aria-required={required || undefined}
        aria-describedby={
          [descriptionIdentifier, errorIdentifier].filter(Boolean).join(" ") ||
          undefined
        }
        className={cn(
          "gap-3",
          layout === "columns" &&
            !scrolls &&
            "sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]",
          // Room on every side for the focus ring and the chosen card's
          // thicker border inside the scrolling box.
          scrolls && "overflow-y-auto overscroll-contain rounded-lg p-1"
        )}
        style={
          scrolls && maximumVisibleOptions !== undefined
            ? {
                // Half of the next card shows, so it is clear there is more.
                maxHeight: `${(maximumVisibleOptions + 0.5) * (STACKED_CARD_HEIGHT_REM + CARD_GAP_REM)}rem`,
              }
            : undefined
        }
      >
        {options.map((option) => {
          const optionIdentifier = `${id}-${option.value}`;
          return (
            <label
              key={option.value}
              htmlFor={optionIdentifier}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-ring has-[[data-state=checked]]:border-2 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2",
                option.tone
                  ? CHOSEN_TONE_CLASS_NAMES[option.tone]
                  : CHOSEN_CLASS_NAME,
                option.disabled &&
                  "cursor-not-allowed opacity-60 hover:border-border"
              )}
            >
              <RadioGroupItem
                id={optionIdentifier}
                value={option.value}
                disabled={option.disabled}
                className="mt-0.5"
              />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-sm font-medium leading-5">
                  {option.label}
                </span>
                {option.description && (
                  <span className="text-caption text-muted-foreground">
                    {option.description}
                  </span>
                )}
                {option.note && (
                  <span className="text-caption text-muted-foreground">
                    {option.note}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </RadioGroup>
      {error && <FieldError id={errorIdentifier}>{error}</FieldError>}
    </FieldSet>
  );
}

export type { ChoiceCardOption };
