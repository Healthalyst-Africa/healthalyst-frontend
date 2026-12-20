"use client";

import { FieldLabelText } from "@okrenahealth/ui/components/forms/field-label-text";
import { cn } from "@okrenahealth/ui/lib/utilities";

type WeekdayPickerOption = { value: string; label: string };

/**
 * Days of the week chosen by pressing each one, such as the days a site is
 * open. Each day is a toggle button that says whether it is chosen.
 */
export function WeekdayPicker({
  id,
  legend,
  days,
  value,
  onValueChange,
  required = false,
  error,
  disabled = false,
  className,
}: {
  id: string;
  legend: string;
  days: readonly WeekdayPickerOption[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
}) {
  const errorIdentifier = error ? `${id}-error` : undefined;

  function toggleDay(day: string) {
    onValueChange(
      value.includes(day)
        ? value.filter((chosenDay) => chosenDay !== day)
        : days
            .map((option) => option.value)
            .filter((option) => option === day || value.includes(option))
    );
  }

  return (
    <fieldset
      id={id}
      tabIndex={-1}
      aria-describedby={errorIdentifier}
      aria-invalid={Boolean(error) || undefined}
      className={cn("flex min-w-0 flex-col gap-2 outline-none", className)}
    >
      <legend className="mb-2 text-sm font-medium">
        <FieldLabelText label={legend} required={required} />
      </legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {days.map((day) => {
          const isChosen = value.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              aria-pressed={isChosen}
              disabled={disabled}
              onClick={() => toggleDay(day.value)}
              className={cn(
                "min-h-10 rounded-md border px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                isChosen
                  ? "border-gold bg-gold-subtle font-medium text-foreground"
                  : "border-input bg-background text-muted-foreground hover:border-foreground/40"
              )}
            >
              {day.label}
            </button>
          );
        })}
      </div>
      {error && (
        <p
          id={errorIdentifier}
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}

export type { WeekdayPickerOption };
