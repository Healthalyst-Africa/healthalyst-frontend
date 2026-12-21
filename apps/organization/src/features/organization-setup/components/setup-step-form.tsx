"use client";

import type { FormEvent, ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { useSetupStep } from "~/features/organization-setup/hooks/use-setup-step";

/**
 * One setup step: its fields, any message about the step as a whole, and
 * "Previous" and "Save & continue". Continuing runs the step's own checks.
 */
export function SetupStepForm({
  label,
  stepError,
  onContinue,
  children,
}: {
  /** Names the form for assistive technology, such as "Branches". */
  label: string;
  /** A problem with the step as a whole, such as "Add at least one branch." */
  stepError?: string;
  /** Checks and keeps the step; returns false to stay on it. */
  onContinue: () => boolean;
  children: ReactNode;
}) {
  const { previousStep, nextStep, goToStep } = useSetupStep();

  function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (onContinue() && nextStep) goToStep(nextStep);
  }

  return (
    <form
      aria-label={label}
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-6"
    >
      {stepError && (
        <div id="setup-step-errors" tabIndex={-1} className="outline-none">
          <NoticeBanner tone="error" title={stepError} />
        </div>
      )}
      {children}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {previousStep && (
          <ActionButton
            type="button"
            variant="outline"
            className="rounded-full"
            leadingIcon={<ChevronLeftIcon />}
            onClick={() => goToStep(previousStep)}
          >
            Previous
          </ActionButton>
        )}
        <ActionButton
          type="submit"
          className="rounded-full"
          trailingIcon={<ChevronRightIcon />}
        >
          {nextStep ? "Save & continue" : "Save & complete"}
        </ActionButton>
      </div>
    </form>
  );
}
