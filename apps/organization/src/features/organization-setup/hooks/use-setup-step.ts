"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ORGANIZATION_SETUP_STEPS,
  SETUP_STEP_QUERY_PARAMETER,
  type OrganizationSetupStepIdentifier,
} from "~/features/organization-setup/config/organization-setup-steps";

const FIRST_STEP = ORGANIZATION_SETUP_STEPS[0].identifier;

function isSetupStep(
  value: string | null
): value is OrganizationSetupStepIdentifier {
  return ORGANIZATION_SETUP_STEPS.some((step) => step.identifier === value);
}

/** The setup step kept in the address, so refresh and back keep the place. */
export function useSetupStep() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParameters = useSearchParams();
  const requestedStep = searchParameters.get(SETUP_STEP_QUERY_PARAMETER);
  const currentStep = isSetupStep(requestedStep) ? requestedStep : FIRST_STEP;
  const currentIndex = ORGANIZATION_SETUP_STEPS.findIndex(
    (step) => step.identifier === currentStep
  );

  const stepAddress = useCallback(
    (step: OrganizationSetupStepIdentifier) => {
      const nextSearchParameters = new URLSearchParams(
        searchParameters.toString()
      );
      if (step === FIRST_STEP) {
        nextSearchParameters.delete(SETUP_STEP_QUERY_PARAMETER);
      } else {
        nextSearchParameters.set(SETUP_STEP_QUERY_PARAMETER, step);
      }
      const query = nextSearchParameters.toString();
      return `${pathname}${query ? `?${query}` : ""}`;
    },
    [pathname, searchParameters]
  );

  const goToStep = useCallback(
    (step: OrganizationSetupStepIdentifier) => {
      router.push(`${stepAddress(step)}#setup-content`);
    },
    [router, stepAddress]
  );

  return {
    currentStep,
    currentIndex,
    previousStep: ORGANIZATION_SETUP_STEPS[currentIndex - 1]?.identifier,
    nextStep: ORGANIZATION_SETUP_STEPS[currentIndex + 1]?.identifier,
    stepAddress,
    goToStep,
  };
}
