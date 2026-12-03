"use client";

import { useState, type ReactNode } from "react";
import { format, isValid, parse } from "date-fns";
import { DateIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { HintText } from "@okrenahealth/ui/components/hint-text";
import { Calendar } from "@okrenahealth/ui/primitives/calendar";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@okrenahealth/ui/primitives/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@okrenahealth/ui/primitives/popover";
import { FieldLabelText } from "@okrenahealth/ui/components/forms/field-label-text";
import { cn } from "@okrenahealth/ui/lib/utilities";

/** Values are calendar dates written as `yyyy-MM-dd`, without a time zone. */
const DATE_VALUE_FORMAT = "yyyy-MM-dd";
const DATE_DISPLAY_FORMAT = "EEE d MMM yyyy";

function readDateValue(value: string): Date | undefined {
  if (!value) return undefined;
  const date = parse(value, DATE_VALUE_FORMAT, new Date());
  return isValid(date) ? date : undefined;
}

type DatePickerFieldProperties = {
  id: string;
  label: string;
  /**
   * Keeps the label for screen readers only, where the surrounding controls
   * already make the field's purpose clear, such as a day with arrows.
   */
  hideLabel?: boolean;
  /** The chosen date as `yyyy-MM-dd`, or an empty string. */
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  description?: ReactNode;
  /** Validation message shown below the control and linked to it. */
  error?: string;
  /** The earliest date that can be chosen, as `yyyy-MM-dd`. */
  earliestDate?: string;
  /** The latest date that can be chosen, as `yyyy-MM-dd`, such as today for a past event. */
  latestDate?: string;
  /** Marks the field with an asterisk and announces it as required. */
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

/**
 * A labelled date chosen from a calendar. The calendar supports the keyboard:
 * arrow keys move between days, Page Up and Page Down change month.
 */
export function DatePickerField({
  id,
  label,
  value,
  onValueChange,
  placeholder = "Choose a date",
  description,
  error,
  earliestDate,
  latestDate,
  required = false,
  hideLabel = false,
  disabled,
  className,
}: DatePickerFieldProperties) {
  const [open, setOpen] = useState(false);
  const selectedDate = readDateValue(value);
  const earliest = earliestDate ? readDateValue(earliestDate) : undefined;
  const latest = latestDate ? readDateValue(latestDate) : undefined;
  const disabledDays = [
    ...(earliest ? [{ before: earliest }] : []),
    ...(latest ? [{ after: latest }] : []),
  ];
  const descriptionIdentifier = description ? `${id}-description` : "";
  const errorIdentifier = error ? `${id}-error` : "";
  const labelIdentifier = `${id}-label`;
  const describedBy =
    [descriptionIdentifier, errorIdentifier].filter(Boolean).join(" ") ||
    undefined;

  return (
    <Field
      className={cn("gap-1.5", className)}
      data-invalid={Boolean(error)}
      data-disabled={disabled || undefined}
    >
      <FieldLabel
        id={labelIdentifier}
        htmlFor={id}
        className={cn(hideLabel && "sr-only")}
      >
        <FieldLabelText label={label} required={required} announceRequired />
      </FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <ActionButton
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-labelledby={`${labelIdentifier} ${id}`}
            aria-describedby={describedBy}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              "h-11 w-full justify-between rounded-md bg-card px-3 font-normal",
              !selectedDate && "text-muted-foreground",
              error && "border-destructive"
            )}
          >
            {selectedDate
              ? format(selectedDate, DATE_DISPLAY_FORMAT)
              : placeholder}
            <DateIcon aria-hidden="true" className="size-4 opacity-60" />
          </ActionButton>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            defaultMonth={selectedDate ?? earliest ?? latest}
            weekStartsOn={1}
            disabled={disabledDays.length > 0 ? disabledDays : undefined}
            onSelect={(date) => {
              onValueChange(date ? format(date, DATE_VALUE_FORMAT) : "");
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      {description && (
        <HintText id={descriptionIdentifier}>{description}</HintText>
      )}
      {error && <FieldError id={errorIdentifier}>{error}</FieldError>}
    </Field>
  );
}
