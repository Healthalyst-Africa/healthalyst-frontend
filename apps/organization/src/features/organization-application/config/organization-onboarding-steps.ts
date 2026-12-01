/** The address query parameter that holds the current onboarding step. */
export const ONBOARDING_STEP_QUERY_PARAMETER = "step";

export const ORGANIZATION_ONBOARDING_STEPS = [
  {
    identifier: "details",
    title: "Organisation details",
    description: "Facility, contact and address details",
  },
  {
    identifier: "verification",
    title: "Account verification",
    description: "Complete remaining account checks",
  },
  {
    identifier: "documents",
    title: "Supporting documents",
    description: "Registration and facility documents",
  },
  {
    identifier: "review",
    title: "Submit for review",
    description: "Okrena Health reviews your organisation before access opens",
  },
] as const;

export type OrganizationOnboardingStepIdentifier =
  (typeof ORGANIZATION_ONBOARDING_STEPS)[number]["identifier"];
