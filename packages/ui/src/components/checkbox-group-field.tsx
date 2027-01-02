"use client";

import { Checkbox } from "@okrenahealth/ui/primitives/checkbox";
import { CheckboxField } from "@okrenahealth/ui/components/checkbox-field";
import { FieldLabelText } from "@okrenahealth/ui/components/forms/field-label-text";
import { cn } from "@okrenahealth/ui/lib/utilities";

type CheckboxGroupOption = { value: string; label: string };

/**
 * Several choices under one question, each a labelled checkbox, such as the
 * branches a service is offered at. Shows one message for the whole group.
 */
export function CheckboxGroupField({
  id,
  legend,
  description,
  options,
  value,
  onValueChange,
  required = false,
  error,
  emptyMessage,
  variant = "default",
  className,
}: {
  id: string;
  legend: string;
  description?: string;
  options: readonly CheckboxGroupOption[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  required?: boolean;
  error?: string;
  /** Shown when there is nothing to choose yet. */
  emptyMessage?: string;
  /** `card` renders each option as a bordered card; `default` is a plain checkbox list. */
  variant?: "default" | "card";
  className?: string;
}) {
  const descriptionIdentifier = description ? `${id}-description` : undefined;
  const errorIdentifier = error ? `${id}-error` : undefined;

  function toggle(optionValue: string, checked: boolean) {
    onValueChange(
      options
        .map((option) => option.value)
        .filter((candidate) =>
          candidate === optionValue ? checked : value.includes(candidate)
        )
    );
  }

  return (
    <fieldset
      id={id}
      tabIndex={-1}
      aria-describedby={
        [descriptionIdentifier, errorIdentifier].filter(Boolean).join(" ") ||
        undefined
      }
      aria-invalid={Boolean(error) || undefined}
      className={cn("flex min-w-0 flex-col gap-2 outline-none", className)}
    >
      {/* The size of the field labels beside it and heavier than them, so
          the group it opens is easy to pick out. */}
      <legend className="text-base font-semibold leading-normal">
        <FieldLabelText label={legend} required={required} />
      </legend>
      {description && (
        <p id={descriptionIdentifier} className="text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {options.length === 0 && emptyMessage ? (
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      ) : variant === "card" ? (
        <div className="grid gap-4 pt-1 sm:grid-cols-2">
          {options.map((option) => {
            const isChecked = value.includes(option.value);
            const optionId = `${id}-${option.value}`;
            return (
              <label
                key={option.value}
                htmlFor={optionId}
                // At least the height of a text field, so a row of these sits
                // level with the fields above and below it, while a long name
                // still grows its own box rather than spilling out of it.
                className={cn(
                  "flex min-h-14 cursor-pointer items-center gap-3 rounded-field border px-4 py-2 transition-colors hover:bg-secondary",
                  isChecked
                    ? "border-checkbox-checked bg-checkbox-checked/5"
                    : "border-input bg-card"
                )}
              >
                <Checkbox
                  id={optionId}
                  checked={isChecked}
                  onCheckedChange={(checked) =>
                    toggle(option.value, Boolean(checked))
                  }
                />
                <span className="text-sm">{option.label}</span>
              </label>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap gap-x-6 gap-y-3 pt-1">
          {options.map((option) => (
            <CheckboxField
              key={option.value}
              id={`${id}-${option.value}`}
              label={option.label}
              checked={value.includes(option.value)}
              onCheckedChange={(checked) => toggle(option.value, checked)}
            />
          ))}
        </div>
      )}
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

export type { CheckboxGroupOption };
