"use client";

import { useCallback, useState } from "react";
import type { z } from "zod";
import {
  collectFieldErrors,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";

/**
 * Checks a step against its schema when the person continues: errors appear
 * beside their fields and focus moves to the first one. Editing a field
 * clears its message.
 */
export function useStepValidation<Schema extends z.ZodType>(schema: Schema) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = useCallback(
    (values: z.input<Schema>) => {
      const result = schema.safeParse(values);
      if (result.success) {
        setFieldErrors({});
        return true;
      }
      const errors = collectFieldErrors(result.error);
      setFieldErrors(errors);
      const firstPath = Object.keys(errors)[0];
      if (firstPath !== undefined) {
        // Wait for the messages to render before moving focus.
        globalThis.requestAnimationFrame(() => {
          const control =
            document.getElementById(fieldIdentifier(firstPath)) ??
            document.getElementById("setup-step-errors");
          control?.focus();
        });
      }
      return false;
    },
    [schema]
  );

  const clearError = useCallback((path: string) => {
    setFieldErrors((current) => {
      if (!(path in current)) return current;
      const remaining = { ...current };
      delete remaining[path];
      return remaining;
    });
  }, []);

  return { fieldErrors, validate, clearError };
}
