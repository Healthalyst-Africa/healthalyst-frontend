"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { PlatformApiError } from "@okrenahealth/platform-api/api-error";
import { useNewPasswordFeedback } from "@okrenahealth/ui/hooks/use-new-password-feedback";
import { PASSWORD_LIMITS } from "~/features/authentication/config/authentication-limits";
import { registrationSteps } from "~/features/organization-registration/config/organization-registration-form-definition";
import { useOrganizationRegistrationMutation } from "~/features/organization-registration/hooks/use-organization-registration";
import { registrationSchema } from "~/features/organization-registration/schemas/organization-registration-schema";
import type { PendingStepFocus } from "~/features/organization-registration/types/registration-step";
import { findFirstStepIndexWithErrors } from "~/features/organization-registration/utilities/registration-step-errors";
import { clearRegistrationFieldErrors } from "~/features/organization-registration/utilities/registration-field-errors";
import {
  focusFirstInvalidField,
  parseFormData,
  pickFieldErrors,
} from "~/shared/forms/form-validation";
const FINAL_STEP_INDEX = registrationSteps.length - 1;
export function useOrganizationRegistrationWorkflow({
  partnerInvitationToken,
  initialStateCode = "",
}: {
  /** Sent with the registration when the visitor came from a partner invitation. */
  partnerInvitationToken?: string;
  initialStateCode?: string;
} = {}) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // The area list follows the state, so both are tracked while the form is open.
  const [stateCode, setStateCode] = useState(initialStateCode);
  const [localGovernmentArea, setLocalGovernmentArea] = useState("");
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaChallengeKey, setCaptchaChallengeKey] = useState(0);
  const cardReference = useRef<HTMLDivElement>(null);
  const formReference = useRef<HTMLFormElement>(null);
  const stepHeadingReference = useRef<HTMLHeadingElement>(null);
  const pendingStepFocusReference = useRef<PendingStepFocus | null>(null);
  const registrationMutation = useOrganizationRegistrationMutation();
  const passwordFeedback = useNewPasswordFeedback({
    fieldNames: { password: "password", confirmation: "confirmPassword" },
    limits: PASSWORD_LIMITS,
  });
  const registrationError = registrationMutation.error;
  const isSubmitting = registrationMutation.isPending;
  const isFinalStep = currentStepIndex === FINAL_STEP_INDEX;
  const administratorEmailAddress =
    registrationMutation.variables?.admin.email ?? "";

  const handleCaptchaTokenChange = useCallback(
    (responseToken: string | null) => {
      setCaptchaToken(responseToken);
    },
    []
  );

  function applyStepFocus(stepFocus: PendingStepFocus) {
    if (stepFocus.kind === "invalid-field") {
      if (formReference.current) {
        focusFirstInvalidField(formReference.current, stepFocus.errors);
      }
      return;
    }
    cardReference.current?.scrollTo({ top: 0 });
    stepHeadingReference.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const pendingStepFocus = pendingStepFocusReference.current;
    if (!pendingStepFocus) return;
    pendingStepFocusReference.current = null;
    applyStepFocus(pendingStepFocus);
  }, [currentStepIndex]);

  function showStep(stepIndex: number, stepFocus: PendingStepFocus) {
    if (stepIndex !== FINAL_STEP_INDEX) {
      setCaptchaToken(null);
    }
    if (stepIndex === currentStepIndex) {
      applyStepFocus(stepFocus);
      return;
    }
    pendingStepFocusReference.current = stepFocus;
    setCurrentStepIndex(stepIndex);
  }

  /** Shows every error, then opens the earliest step that has one. */
  function showFieldErrors(errors: Record<string, string>) {
    setFieldErrors(errors);
    const stepIndex = findFirstStepIndexWithErrors(errors);
    if (stepIndex === undefined) return;
    showStep(stepIndex, {
      kind: "invalid-field",
      errors: pickFieldErrors(
        errors,
        registrationSteps[stepIndex]?.fieldNames ?? []
      ),
    });
  }

  function handleFieldChange(fieldName: string) {
    setFieldErrors((currentErrors) =>
      clearRegistrationFieldErrors(currentErrors, fieldName)
    );
    registrationMutation.reset();
  }

  function handleFieldValueChange(fieldName: string, value: string) {
    if (fieldName === "stateCode" && value !== stateCode) {
      setStateCode(value);
      setLocalGovernmentArea("");
      setFieldErrors((currentErrors) =>
        clearRegistrationFieldErrors(currentErrors, "localGovernmentArea")
      );
    }
    if (fieldName === "localGovernmentArea") setLocalGovernmentArea(value);
    passwordFeedback.handleValueChange(fieldName, value);
  }

  function handleRegistrationSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const validationResult = parseFormData(
      registrationSchema,
      new FormData(formEvent.currentTarget)
    );

    if (!isFinalStep) {
      const stepErrors = validationResult.success
        ? {}
        : pickFieldErrors(
            validationResult.errors,
            registrationSteps[currentStepIndex]?.fieldNames ?? []
          );
      setFieldErrors(stepErrors);
      if (Object.keys(stepErrors).length > 0) {
        showStep(currentStepIndex, {
          kind: "invalid-field",
          errors: stepErrors,
        });
        return;
      }
      showStep(currentStepIndex + 1, { kind: "step-heading" });
      return;
    }

    registrationMutation.reset();
    if (!validationResult.success) {
      showFieldErrors(validationResult.errors);
      return;
    }

    if (!captchaToken) {
      return;
    }

    setFieldErrors({});
    registrationMutation.mutate(
      {
        ...validationResult.data,
        captchaToken,
        ...(partnerInvitationToken ? { partnerInvitationToken } : {}),
      },
      {
        onError: (error) => {
          if (
            error instanceof PlatformApiError &&
            Object.keys(error.fieldErrors).length > 0
          ) {
            showFieldErrors({ ...error.fieldErrors });
          }
        },
        onSettled: () => {
          setCaptchaToken(null);
          setCaptchaChallengeKey((currentKey) => currentKey + 1);
        },
      }
    );
  }

  return {
    // Live password feedback shows over an older error for the same field.
    fieldErrors: { ...fieldErrors, ...passwordFeedback.errors },
    fieldStatuses: passwordFeedback.statuses,
    handleFieldValueChange,
    stateCode,
    controlledValues: { localGovernmentArea },
    handleFieldBlur: passwordFeedback.handleFieldBlur,
    currentStepIndex,
    captchaToken,
    captchaChallengeKey,
    cardReference,
    formReference,
    stepHeadingReference,
    registrationMutation,
    registrationError,
    isSubmitting,
    isFinalStep,
    administratorEmailAddress,
    handleCaptchaTokenChange,
    showStep,
    handleFieldChange,
    handleRegistrationSubmit,
  };
}
