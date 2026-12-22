"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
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
  createRegisteredDraft,
  createSampleDraft,
} from "~/features/organization-setup/utilities/organization-setup-draft";
import { setupDraftStorageKey } from "~/features/organization-setup/utilities/organization-setup-draft-storage";
import {
  usePlatformBranchesQuery,
  usePlatformOrganizationQuery,
} from "~/features/organization-management/hooks/use-platform-organization";
import {
  useSetupProgressQuery,
  useMarkSetupStepMutation,
} from "~/features/organization-setup/hooks/use-setup-progress";
import { completedFrontendSteps } from "~/features/organization-setup/services/setup-progress-service";
import { usePlatformSession } from "~/infrastructure/auth/platform-session-provider";
import { ORGANIZATION_ROUTES } from "~/config/routes";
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
 * The nine-step organisation setup wizard. Loads setup progress from the API
 * so the wizard resumes at the right step and marks each step done on Continue.
 * `?sample=filled` opens it with the design's sample organisation (dev only).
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
  const router = useRouter();
  const searchParameters = useSearchParams();
  const isSample =
    searchParameters.get(SETUP_SAMPLE_QUERY_PARAMETER) === "filled";

  const { platformSession, isRestoring } = usePlatformSession();
  const organizationId = platformSession?.activeContext.organizationId ?? null;
  const userId = platformSession?.user.id ?? "";

  const setupProgressQuery = useSetupProgressQuery({ organizationId, userId });
  // Registration already captured these; the first two steps open with them
  // rather than asking the owner to type them again. The organisation profile
  // is used, not the onboarding application, because an organisation Okrena
  // Health registered directly has a profile but no application.
  const organizationQuery = usePlatformOrganizationQuery({
    organizationId,
    userId,
  });
  const branchesQuery = usePlatformBranchesQuery({ organizationId, userId });
  const { mutate: markStep } = useMarkSetupStepMutation({
    organizationId: organizationId ?? "",
    userId,
  });

  // Redirect to sign-in when not authenticated.
  useEffect(() => {
    if (!isRestoring && !platformSession) {
      router.replace(ORGANIZATION_ROUTES.home);
    }
  }, [isRestoring, platformSession, router]);

  // Redirect to products once setup is complete.
  useEffect(() => {
    if (setupProgressQuery.data?.completedAt) {
      router.replace(ORGANIZATION_ROUTES.products);
    }
  }, [setupProgressQuery.data?.completedAt, router]);

  if (isRestoring || (!platformSession && !isRestoring)) {
    return <BrandLoader markSource={BRAND_MARK_SOURCE} label="Opening setup" />;
  }

  if (
    organizationId !== null &&
    (setupProgressQuery.isPending ||
      organizationQuery.isPending ||
      branchesQuery.isPending)
  ) {
    return <BrandLoader markSource={BRAND_MARK_SOURCE} label="Opening setup" />;
  }

  const completedSteps = setupProgressQuery.data
    ? completedFrontendSteps(setupProgressQuery.data)
    : [];

  function createInitialDraft() {
    if (isSample) return createSampleDraft();
    const registeredOrganisation = organizationQuery.data;
    const draft =
      registeredOrganisation && platformSession
        ? createRegisteredDraft(
            registeredOrganisation,
            platformSession.user,
            branchesQuery.data ?? []
          )
        : createEmptyDraft();
    return { ...draft, completedSteps };
  }

  function handleStepComplete(step: OrganizationSetupStepIdentifier) {
    if (organizationId) markStep({ step, status: "DONE" });
  }

  return (
    <OrganizationSetupDraftProvider
      createInitialDraft={createInitialDraft}
      // The sample walkthrough is nobody's real work, so it is not kept.
      storageKey={
        isSample || !organizationId
          ? undefined
          : setupDraftStorageKey(organizationId)
      }
      onStepComplete={handleStepComplete}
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
              Every step is complete. You can update any section from the
              settings page.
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
