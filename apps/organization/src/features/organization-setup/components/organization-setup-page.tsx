"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BrandLoader } from "@okrenahealth/ui/components/brand-loader";
import { OnboardingProgress } from "@okrenahealth/ui/components/onboarding-progress";
import { OnboardingProgressSummary } from "@okrenahealth/ui/components/onboarding-progress-summary";
import { StateNotice } from "@okrenahealth/ui/components/notice-banner";
import OrganizationOnboardingLayout from "~/components/ui/organization-onboarding-layout";
import { BRAND_MARK_SOURCE } from "~/config/brand";
import { OKRENA_HEALTH_CONTACT_ADDRESS } from "~/config/routes";
import {
  ORGANIZATION_SETUP_STEPS,
  SETUP_SAMPLE_QUERY_PARAMETER,
  type OrganizationSetupStepIdentifier,
} from "~/features/organization-setup/config/organization-setup-steps";
import { OrganizationSetupDraftProvider } from "~/features/organization-setup/components/organization-setup-draft-provider";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useSetupStep } from "~/features/organization-setup/hooks/use-setup-step";
import {
  createEmptyDraft,
  createSampleDraft,
} from "~/features/organization-setup/utilities/organization-setup-draft";
import { OrganisationStep } from "~/features/organization-setup/components/organisation-step";
import { BranchesStep } from "~/features/organization-setup/components/branches-step";
import { DepartmentsStep } from "~/features/organization-setup/components/departments-step";
import { WardsStep } from "~/features/organization-setup/components/wards-step";
import { ServicesStep } from "~/features/organization-setup/components/services-step";
import { RolesStep } from "~/features/organization-setup/components/roles-step";
import { StaffStep } from "~/features/organization-setup/components/staff-step";
import { RegistrationNumberStep } from "~/features/organization-setup/components/registration-number-step";
import { PartnersStep } from "~/features/organization-setup/components/partners-step";

const STEP_COMPONENTS: Record<
  OrganizationSetupStepIdentifier,
  () => React.JSX.Element
> = {
  organisation: OrganisationStep,
  branches: BranchesStep,
  departments: DepartmentsStep,
  wards: WardsStep,
  services: ServicesStep,
  roles: RolesStep,
  staff: StaffStep,
  "registration-number": RegistrationNumberStep,
  partners: PartnersStep,
};

/**
 * The nine-step organisation setup from the Figma design, as screens only:
 * entries stay in this page's memory and nothing is sent to the server.
 * `?sample=filled` opens it with the design's sample organisation.
 */
export default function OrganizationSetupPage() {
  return (
    <Suspense
      fallback={
        <BrandLoader markSource={BRAND_MARK_SOURCE} label="Opening setup" />
      }
    >
      <OrganizationSetupWithDraft />
    </Suspense>
  );
}

function OrganizationSetupWithDraft() {
  const searchParameters = useSearchParams();
  const isSample =
    searchParameters.get(SETUP_SAMPLE_QUERY_PARAMETER) === "filled";

  return (
    <OrganizationSetupDraftProvider
      createInitialDraft={isSample ? createSampleDraft : createEmptyDraft}
    >
      <OrganizationSetupWorkspace />
    </OrganizationSetupDraftProvider>
  );
}

function OrganizationSetupWorkspace() {
  const { draft } = useOrganizationSetupDraft();
  const { currentStep, currentIndex, stepAddress, goToStep } = useSetupStep();
  const step = ORGANIZATION_SETUP_STEPS[currentIndex];
  const StepComponent = STEP_COMPONENTS[currentStep];
  const isFinished =
    currentStep === "partners" && draft.completedSteps.includes("partners");

  const progressSteps = ORGANIZATION_SETUP_STEPS.map((setupStep) => ({
    identifier: setupStep.identifier,
    title: setupStep.title,
    description: setupStep.description,
    complete: draft.completedSteps.includes(setupStep.identifier),
    current: setupStep.identifier === currentStep,
    href: stepAddress(setupStep.identifier),
    onSelect: () => goToStep(setupStep.identifier),
  }));
  const progressLabel = `Step ${currentIndex + 1} of ${ORGANIZATION_SETUP_STEPS.length}`;

  return (
    <OrganizationOnboardingLayout
      progress={
        <OnboardingProgress steps={progressSteps} label={progressLabel} />
      }
      compactProgress={
        <OnboardingProgressSummary
          steps={progressSteps}
          label={progressLabel}
        />
      }
      actions={
        <a
          href={OKRENA_HEALTH_CONTACT_ADDRESS}
          className="inline-flex min-h-10 items-center rounded-full border border-input px-4 text-sm font-semibold hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Contact support
        </a>
      }
    >
      <div id="setup-content" className="flex flex-col gap-7">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold">{step.heading}</h1>
          <p className="max-w-2xl text-base leading-normal text-muted-foreground">
            {step.introduction}
          </p>
        </div>
        {isFinished ? (
          <StateNotice tone="success" title="Your organisation is set up">
            <p>
              Every step is complete. These screens are not connected to Okrena
              Health yet, so nothing has been saved.
            </p>
          </StateNotice>
        ) : (
          // A fresh step per address, so its messages start clear.
          <StepComponent key={currentStep} />
        )}
      </div>
    </OrganizationOnboardingLayout>
  );
}
