"use client";

import type { ChangeEvent } from "react";
import type {
  FormFieldDefinition,
  FormDefinition,
} from "@okrenahealth/ui/types/form-definition";
import { isFocusLeaving } from "@okrenahealth/ui/lib/focus";
import { cn } from "@okrenahealth/ui/lib/utilities";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@okrenahealth/ui/primitives/field";
import { HintText } from "@okrenahealth/ui/components/hint-text";
import { Checkbox } from "@okrenahealth/ui/primitives/checkbox";
import { Input } from "@okrenahealth/ui/primitives/input";
import { MultiSelect } from "@okrenahealth/ui/components/multi-select";
import { PasswordInput } from "@okrenahealth/ui/components/password-input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@okrenahealth/ui/primitives/select";
import { Textarea } from "@okrenahealth/ui/primitives/textarea";
import { FieldLabelText } from "./field-label-text";
import { FieldStatusMessage, type FieldStatus } from "./field-status-message";

export function DynamicFormField({
  definition,
  field,
  error,
  status,
  defaultSelection,
  defaultValue,
  disabled: formDisabled,
  onFieldChange,
  onFieldBlur,
  value,
  onValueChange,
}: {
  definition: FormDefinition;
  field: FormFieldDefinition;
  error?: string;
  /** Live feedback shown while there is no error. */
  status?: FieldStatus;
  defaultSelection?: readonly string[];
  /** Starting text or choice when the field is not controlled by `value`. */
  defaultValue?: string;
  disabled: boolean;
  onFieldChange?: (fieldName: string) => void;
  onFieldBlur?: (fieldName: string) => void;
  value?: string;
  onValueChange?: (fieldName: string, value: string) => void;
}) {
  const disabled = formDisabled || Boolean(field.disabled);
  const fieldIdentifier = `${definition.identifier}-${field.name}`;
  const descriptionIdentifier = field.description
    ? `${fieldIdentifier}-description`
    : undefined;
  const errorIdentifier = error ? `${fieldIdentifier}-error` : undefined;
  const visibleStatus = error ? undefined : status;
  const statusIdentifier = visibleStatus
    ? `${fieldIdentifier}-status`
    : undefined;
  const describedBy =
    [descriptionIdentifier, errorIdentifier, statusIdentifier]
      .filter(Boolean)
      .join(" ") || undefined;

  if (field.kind === "checkbox") {
    return (
      <Field
        className={cn("gap-1.5", field.columnSpan === 2 && "sm:col-span-2")}
        data-invalid={Boolean(error)}
        data-disabled={disabled}
      >
        <div className="flex items-start gap-3">
          <Checkbox
            className="mt-0.5"
            id={fieldIdentifier}
            name={field.name}
            value={field.value ?? "on"}
            required={field.required}
            disabled={disabled}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={describedBy}
            onCheckedChange={() => onFieldChange?.(field.name)}
          />
          <FieldLabel
            className="text-xs font-normal leading-5"
            htmlFor={fieldIdentifier}
          >
            <FieldLabelText label={field.label} required={field.required} />
          </FieldLabel>
        </div>
        {field.description && (
          <HintText id={descriptionIdentifier}>{field.description}</HintText>
        )}
        {error && <FieldError id={errorIdentifier}>{error}</FieldError>}
      </Field>
    );
  }

  if (field.kind === "checkbox-group") {
    return (
      <FieldSet
        className={cn("gap-2", field.columnSpan === 2 && "sm:col-span-2")}
        id={fieldIdentifier}
        tabIndex={-1}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        data-invalid={Boolean(error)}
      >
        <FieldLegend
          className={cn("mb-3 text-sm", field.hideLabel && "sr-only")}
          variant="label"
        >
          <FieldLabelText
            label={field.label}
            required={field.required}
            announceRequired
          />
        </FieldLegend>
        {field.description && (
          <HintText id={descriptionIdentifier}>{field.description}</HintText>
        )}
        <div className="flex flex-col gap-3">
          {field.options.map((option) => {
            const optionIdentifier = `${fieldIdentifier}-${option.value}`;

            return (
              <div key={option.value} className="flex items-center gap-3">
                <Checkbox
                  id={optionIdentifier}
                  name={field.name}
                  value={option.value}
                  disabled={disabled}
                  aria-invalid={Boolean(error) || undefined}
                  onCheckedChange={() => onFieldChange?.(field.name)}
                />
                <FieldLabel className="font-normal" htmlFor={optionIdentifier}>
                  {option.label}
                </FieldLabel>
              </div>
            );
          })}
        </div>
        {error && <FieldError id={errorIdentifier}>{error}</FieldError>}
      </FieldSet>
    );
  }

  const controlProperties = {
    id: fieldIdentifier,
    name: field.name,
    required: field.required,
    disabled,
    value,
    ...(value === undefined && defaultValue !== undefined
      ? { defaultValue }
      : {}),
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": describedBy,
    onChange: (
      changeEvent: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      onFieldChange?.(field.name);
      onValueChange?.(field.name, changeEvent.currentTarget.value);
    },
  };

  return (
    <Field
      className={cn("gap-1.5", field.columnSpan === 2 && "sm:col-span-2")}
      data-invalid={Boolean(error)}
      data-disabled={disabled}
      // Leaving the whole field, not moving to its "Show password" button.
      onBlur={(focusEvent) => {
        if (isFocusLeaving(focusEvent)) onFieldBlur?.(field.name);
      }}
    >
      <FieldLabel
        className={cn(field.hideLabel && "sr-only")}
        htmlFor={fieldIdentifier}
      >
        <FieldLabelText
          label={field.label}
          required={field.required}
          announceRequired={field.kind === "multi-select"}
        />
      </FieldLabel>
      {field.kind === "select" ? (
        <Select
          name={field.name}
          required={field.required}
          disabled={disabled}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          onValueChange={(selectedValue) => {
            onFieldChange?.(field.name);
            onValueChange?.(field.name, selectedValue);
          }}
        >
          <SelectTrigger
            id={fieldIdentifier}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={describedBy}
          >
            <SelectValue placeholder={field.placeholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {field.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ) : field.kind === "multi-select" ? (
        <MultiSelect
          identifier={fieldIdentifier}
          name={field.name}
          options={field.options}
          placeholder={field.placeholder}
          defaultValues={defaultSelection}
          maximumSelections={field.maximumSelections}
          disabled={disabled}
          invalid={Boolean(error)}
          describedBy={describedBy}
          onValueChange={() => onFieldChange?.(field.name)}
        />
      ) : field.kind === "textarea" ? (
        <Textarea
          {...controlProperties}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
          minLength={field.minLength}
          maxLength={field.maxLength}
          rows={field.rows}
        />
      ) : field.kind === "password" ? (
        <PasswordInput
          {...controlProperties}
          visibilityLabel={field.label}
          borderless={field.borderless}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
          minLength={field.minLength}
          maxLength={field.maxLength}
        />
      ) : (
        <Input
          {...controlProperties}
          className={field.borderless ? "border-0" : undefined}
          type={field.kind}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
          minLength={field.minLength}
          maxLength={field.maxLength}
        />
      )}
      {field.description && (
        <HintText id={descriptionIdentifier}>{field.description}</HintText>
      )}
      {error && <FieldError id={errorIdentifier}>{error}</FieldError>}
      {visibleStatus && statusIdentifier && (
        <FieldStatusMessage
          identifier={statusIdentifier}
          status={visibleStatus}
        />
      )}
    </Field>
  );
}
