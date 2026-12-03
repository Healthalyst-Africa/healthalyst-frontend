"use client";

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@okrenahealth/ui/primitives/field";
import { HintText } from "@okrenahealth/ui/components/hint-text";
import { Textarea } from "@okrenahealth/ui/primitives/textarea";
import { FieldLabelText } from "@okrenahealth/ui/components/forms/field-label-text";
import { cn } from "@okrenahealth/ui/lib/utilities";

type TextAreaFieldProperties = Omit<
  ComponentPropsWithoutRef<"textarea">,
  "id" | "className"
> & {
  id: string;
  label: string;
  description?: ReactNode;
  /** Validation message shown below the control and linked to it. */
  error?: string;
  /** Marks the field with an asterisk and announces it as required. */
  required?: boolean;
  className?: string;
};

/** A labelled multi-line input with its description and validation message. */
const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProperties>(
  (
    {
      id,
      label,
      description,
      error,
      required = false,
      disabled,
      className,
      ...properties
    },
    elementReference
  ) => {
    const descriptionIdentifier = description ? `${id}-description` : "";
    const errorIdentifier = error ? `${id}-error` : "";

    return (
      <Field
        className={cn("gap-1.5", className)}
        data-invalid={Boolean(error)}
        data-disabled={disabled || undefined}
      >
        <FieldLabel htmlFor={id}>
          <FieldLabelText label={label} required={required} />
        </FieldLabel>
        <Textarea
          {...properties}
          ref={elementReference}
          id={id}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-required={required || undefined}
          aria-describedby={
            [descriptionIdentifier, errorIdentifier]
              .filter(Boolean)
              .join(" ") || undefined
          }
        />
        {description && (
          <HintText id={descriptionIdentifier}>{description}</HintText>
        )}
        {error && <FieldError id={errorIdentifier}>{error}</FieldError>}
      </Field>
    );
  }
);

TextAreaField.displayName = "TextAreaField";

export { TextAreaField };
export type { TextAreaFieldProperties };
