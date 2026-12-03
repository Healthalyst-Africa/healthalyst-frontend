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
import { Input } from "@okrenahealth/ui/primitives/input";
import { PasswordInput } from "@okrenahealth/ui/components/password-input";
import { FieldStatusMessage } from "@okrenahealth/ui/components/forms/field-status-message";
import { isFocusLeaving } from "@okrenahealth/ui/lib/focus";
import { FieldLabelText } from "@okrenahealth/ui/components/forms/field-label-text";
import { cn } from "@okrenahealth/ui/lib/utilities";
import type { FieldStatus } from "@okrenahealth/ui/types/field-status";

type TextFieldProperties = Omit<
  ComponentPropsWithoutRef<"input">,
  "id" | "className"
> & {
  id: string;
  label: string;
  hideLabel?: boolean;
  description?: ReactNode;
  /** Validation message shown below the control and linked to it. */
  error?: string;
  /** Live feedback, such as a password's length, shown while there is no error. */
  status?: FieldStatus;
  /**
   * Marks the field with an asterisk and announces it as required. The
   * form's own validation enforces it, so the browser's check stays off.
   */
  required?: boolean;
  /** Runs when focus leaves the whole field, not when it moves within it. */
  onFieldLeave?: () => void;
  className?: string;
  inputClassName?: string;
};

/**
 * A labelled single-line input with its description and validation message.
 * `type="password"` adds a control to show and hide the value.
 */
const TextField = forwardRef<HTMLInputElement, TextFieldProperties>(
  (
    {
      id,
      label,
      hideLabel = false,
      description,
      error,
      status,
      onFieldLeave,
      type = "text",
      required = false,
      disabled,
      className,
      inputClassName,
      "aria-describedby": additionalDescribedBy,
      ...properties
    },
    elementReference
  ) => {
    const descriptionIdentifier = description ? `${id}-description` : "";
    const errorIdentifier = error ? `${id}-error` : "";
    const visibleStatus = error ? undefined : status;
    const statusIdentifier = visibleStatus ? `${id}-status` : "";
    const describedBy =
      [
        additionalDescribedBy,
        descriptionIdentifier,
        errorIdentifier,
        statusIdentifier,
      ]
        .filter(Boolean)
        .join(" ") || undefined;
    const controlProperties = {
      ...properties,
      ref: elementReference,
      id,
      disabled,
      className: inputClassName,
      "aria-invalid": Boolean(error) || undefined,
      "aria-required": required || undefined,
      "aria-describedby": describedBy,
    };

    return (
      <Field
        className={cn("gap-1.5", className)}
        data-invalid={Boolean(error)}
        data-disabled={disabled || undefined}
        onBlur={(focusEvent) => {
          if (onFieldLeave && isFocusLeaving(focusEvent)) onFieldLeave();
        }}
      >
        <FieldLabel className={cn(hideLabel && "sr-only")} htmlFor={id}>
          <FieldLabelText label={label} required={required} />
        </FieldLabel>
        {type === "password" ? (
          <PasswordInput {...controlProperties} visibilityLabel={label} />
        ) : (
          <Input {...controlProperties} type={type} />
        )}
        {description && (
          <HintText id={descriptionIdentifier}>{description}</HintText>
        )}
        {error && <FieldError id={errorIdentifier}>{error}</FieldError>}
        {visibleStatus && (
          <FieldStatusMessage
            identifier={statusIdentifier}
            status={visibleStatus}
          />
        )}
      </Field>
    );
  }
);

TextField.displayName = "TextField";

export { TextField };
export type { TextFieldProperties };
