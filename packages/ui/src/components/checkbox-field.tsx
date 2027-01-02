"use client";

import type { ReactNode } from "react";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@okrenahealth/ui/primitives/field";
import { HintText } from "@okrenahealth/ui/components/hint-text";
import { Checkbox } from "@okrenahealth/ui/primitives/checkbox";
import { FieldLabelText } from "@okrenahealth/ui/components/forms/field-label-text";
import { cn } from "@okrenahealth/ui/lib/utilities";

type CheckboxFieldProperties = {
  id: string;
  label: ReactNode;
  name?: string;
  value?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  required?: boolean;
  disabled?: boolean;
  description?: ReactNode;
  error?: string;
  className?: string;
  onCheckedChange?: (checked: boolean) => void;
};

/** A checkbox with its label beside it and an optional description and error. */
export function CheckboxField({
  id,
  label,
  name,
  value,
  checked,
  defaultChecked,
  required,
  disabled,
  description,
  error,
  className,
  onCheckedChange,
}: CheckboxFieldProperties) {
  const descriptionIdentifier = description ? `${id}-description` : "";
  const errorIdentifier = error ? `${id}-error` : "";

  return (
    <Field
      className={cn("gap-1.5", className)}
      data-invalid={Boolean(error)}
      data-disabled={disabled || undefined}
    >
      <div className="flex items-center gap-3">
        <Checkbox
          id={id}
          name={name}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          aria-required={required || undefined}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={
            [descriptionIdentifier, errorIdentifier]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onCheckedChange={(checkedState) =>
            onCheckedChange?.(checkedState === true)
          }
        />
        <FieldLabel
          htmlFor={id}
          className="font-normal"
          style={{ lineHeight: "1.25rem" }}
        >
          <FieldLabelText label={label} required={required} />
        </FieldLabel>
      </div>
      {description && (
        // Indented to start under the label, past the checkbox and its gap.
        <HintText id={descriptionIdentifier} className="pl-7">
          {description}
        </HintText>
      )}
      {error && <FieldError id={errorIdentifier}>{error}</FieldError>}
    </Field>
  );
}
