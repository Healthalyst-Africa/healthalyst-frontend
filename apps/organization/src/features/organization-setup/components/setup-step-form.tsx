"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { useSetupStep } from "~/features/organization-setup/hooks/use-setup-step";

/**
 * One setup step: its fields, any message about the step as a whole, and
 * "Previous" and "Save & continue". Continuing runs the step's own checks.
 *
 * A step that saves to the server returns a promise from `onContinue`. While
 * it is in flight the button says so and cannot be pressed twice, and a
 * failure keeps the person on the step with their answers intact, rather
 * than moving them on from work that was never saved.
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
  onContinue: () => boolean | Promise<boolean>;
  children: ReactNode;
}) {
  const { previousStep, nextStep, goToStep } = useSetupStep();
  const [isSaving, setIsSaving] = useState(false);
  const [savingError, setSavingError] = useState<string | null>(null);

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (isSaving) return;
    setSavingError(null);
    setIsSaving(true);
    try {
      const kept = await onContinue();
      if (kept && nextStep) goToStep(nextStep);
    } catch (error) {
      setSavingError(
        error instanceof Error
          ? error.message
          : "We could not save this step. Try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  const problem = stepError ?? savingError ?? undefined;

  return (
    <form
      aria-label={label}
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-6"
    >
      {problem && (
        <div id="setup-step-errors" tabIndex={-1} className="outline-none">
          <NoticeBanner tone="error" title={problem} />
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
            disabled={isSaving}
            onClick={() => goToStep(previousStep)}
          >
            Previous
          </ActionButton>
        )}
        <ActionButton
          type="submit"
          className="rounded-full"
          trailingIcon={<ChevronRightIcon />}
          isLoading={isSaving}
          loadingText="Saving"
        >
          {nextStep ? "Save & continue" : "Save & complete"}
        </ActionButton>
      </div>
    </form>
  );
}
