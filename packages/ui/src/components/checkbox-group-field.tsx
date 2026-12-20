"use client";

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
      <legend className="text-sm font-medium">
        <FieldLabelText label={legend} required={required} />
      </legend>
      {description && (
        <p id={descriptionIdentifier} className="text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {options.length === 0 && emptyMessage ? (
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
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
