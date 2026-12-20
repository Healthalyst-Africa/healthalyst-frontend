"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  OrganizationSetupDraftContext,
  type OrganizationSetupDraftValue,
} from "~/features/organization-setup/hooks/use-organization-setup-draft";
import type { OrganizationSetupDraft } from "~/features/organization-setup/utilities/organization-setup-draft";

/** Holds the setup entries in memory; nothing is sent or stored. */
export function OrganizationSetupDraftProvider({
  createInitialDraft,
  children,
}: {
  createInitialDraft: () => OrganizationSetupDraft;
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
    },
    []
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
