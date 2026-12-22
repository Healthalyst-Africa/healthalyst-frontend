"use client";

import { createContext, useContext } from "react";
import type { OrganizationSetupStepIdentifier } from "~/features/organization-setup/config/organization-setup-steps";
import type { OrganizationSetupDraft } from "~/features/organization-setup/utilities/organization-setup-draft";

type DraftSection = Exclude<keyof OrganizationSetupDraft, "completedSteps">;

export type OrganizationSetupDraftValue = {
  draft: OrganizationSetupDraft;
  updateSection: <Section extends DraftSection>(
    section: Section,
    update: (
      current: OrganizationSetupDraft[Section]
    ) => OrganizationSetupDraft[Section]
  ) => void;
  completeStep: (step: OrganizationSetupStepIdentifier) => void;
};

export const OrganizationSetupDraftContext =
  createContext<OrganizationSetupDraftValue | null>(null);

/** The nine steps' entries, shared by every step on the setup page. */
export function useOrganizationSetupDraft() {
  const value = useContext(OrganizationSetupDraftContext);
  if (!value) {
    throw new Error(
      "useOrganizationSetupDraft must be used inside OrganizationSetupDraftProvider."
    );
  }
  return value;
}
