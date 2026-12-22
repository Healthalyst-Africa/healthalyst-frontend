"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  OrganizationSetupDraftContext,
  type OrganizationSetupDraftValue,
} from "~/features/organization-setup/hooks/use-organization-setup-draft";
import type { OrganizationSetupStepIdentifier } from "~/features/organization-setup/config/organization-setup-steps";
import type { OrganizationSetupDraft } from "~/features/organization-setup/utilities/organization-setup-draft";
import {
  clearSavedDraft,
  readSavedDraft,
  saveDraft,
  withKnownBranches,
} from "~/features/organization-setup/utilities/organization-setup-draft-storage";

/** Holds the setup entries and reports each step completion. */
export function OrganizationSetupDraftProvider({
  createInitialDraft,
  storageKey,
  onStepComplete,
  children,
}: {
  createInitialDraft: () => OrganizationSetupDraft;
  /**
   * Where to keep the later steps so a refresh does not empty them. Leave it
   * out for the sample walkthrough, which is not the owner's own work.
   */
  storageKey?: string;
  /** Called after a step is marked done in the draft, e.g. to persist via API. */
  onStepComplete?: (step: OrganizationSetupStepIdentifier) => void;
  children: ReactNode;
}) {
  const [draft, setDraft] = useState(() => {
    const initialDraft = createInitialDraft();
    if (!storageKey) return initialDraft;
    const saved = readSavedDraft(storageKey);
    if (!saved) return initialDraft;
    // Every step comes back as the owner left it. That includes the two steps
    // registration filled in, since the owner may have corrected them, so the
    // saved copy stands in for the organisation profile until setup is done.
    const branchIdentifiers = saved.branches.map((branch) => branch.identifier);
    return { ...initialDraft, ...withKnownBranches(saved, branchIdentifiers) };
  });

  useEffect(() => {
    if (storageKey) saveDraft(storageKey, draft);
  }, [storageKey, draft]);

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
      // Setup is over once partners is done, so the saved copy of the owner's
      // staff and partner contacts has no reason to stay on the computer.
      if (step === "partners" && storageKey) clearSavedDraft(storageKey);
      onStepComplete?.(step);
    },
    [onStepComplete, storageKey]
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
