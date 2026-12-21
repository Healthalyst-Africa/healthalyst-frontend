"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  OrganizationSetupDraftContext,
  type OrganizationSetupDraftValue,
} from "~/features/organization-setup/hooks/use-organization-setup-draft";
import type { OrganizationSetupStepIdentifier } from "~/features/organization-setup/config/organization-setup-steps";
import type { OrganizationSetupDraft } from "~/features/organization-setup/utilities/organization-setup-draft";

/** Holds the setup entries in memory and reports each step completion. */
export function OrganizationSetupDraftProvider({
  createInitialDraft,
  onStepComplete,
  children,
}: {
  createInitialDraft: () => OrganizationSetupDraft;
  /** Called after a step is marked done in the draft, e.g. to persist via API. */
  onStepComplete?: (step: OrganizationSetupStepIdentifier) => void;
  children: ReactNode;
}) {
  const [draft, setDraft] = useState(createInitialDraft);

  const updateSection = useCallback<
    OrganizationSetupDraftValue["updateSection"]
  >((section, update) => {
    setDraft((current) => ({
      ...current,
      [section]: update(current[section]),
    }));
  }, []);

  const completeStep = useCallback<OrganizationSetupDraftValue["completeStep"]>(
    (step) => {
      setDraft((current) =>
        current.completedSteps.includes(step)
          ? current
          : { ...current, completedSteps: [...current.completedSteps, step] }
      );
      onStepComplete?.(step);
    },
    [onStepComplete]
  );

  const value = useMemo(
    () => ({ draft, updateSection, completeStep }),
    [draft, updateSection, completeStep]
  );

  return (
    <OrganizationSetupDraftContext.Provider value={value}>
      {children}
    </OrganizationSetupDraftContext.Provider>
  );
}
