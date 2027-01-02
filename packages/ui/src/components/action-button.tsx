"use client";

import { forwardRef, type ReactNode } from "react";
import { LoaderIcon } from "@okrenahealth/icons";
import {
  Button as ShadcnButton,
  buttonVariants,
  type ButtonProperties as ShadcnButtonProperties,
} from "@okrenahealth/ui/primitives/button";

type ActionButtonProperties = Omit<ShadcnButtonProperties, "asChild"> & {
  isLoading?: boolean;
  loadingText?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProperties>(
  (
    {
      children,
      disabled = false,
      isLoading = false,
      loadingText,
      leadingIcon,
      trailingIcon,
      ...buttonProperties
    },
    elementReference
  ) => (
    <ShadcnButton
      {...buttonProperties}
      ref={elementReference}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
    >
      {isLoading ? (
        <>
          <LoaderIcon aria-hidden="true" className="animate-spin" />
          {loadingText ?? children}
        </>
      ) : (
        <>
          {leadingIcon && (
            <span aria-hidden="true" data-icon="inline-start">
              {leadingIcon}
            </span>
          )}
          {children}
          {trailingIcon && (
            <span aria-hidden="true" data-icon="inline-end">
              {trailingIcon}
            </span>
          )}
        </>
      )}
    </ShadcnButton>
  )
);

ActionButton.displayName = "ActionButton";

/**
 * The classes that give an action its shape, so a link can look like one
 * without a button being wrapped in an anchor. This module owns them because
 * it is the only place allowed to reach for the button primitive; take them
 * from here rather than from the primitive, and render `ActionLink` rather
 * than applying them by hand.
 */
const actionAppearance = buttonVariants;

type ActionVariant = ShadcnButtonProperties["variant"];
type ActionSize = ShadcnButtonProperties["size"];

export { ActionButton, actionAppearance };
export type { ActionButtonProperties, ActionSize, ActionVariant };
