"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AddIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DeleteIcon,
  PrimaryIcon,
} from "@okrenahealth/icons";
import { DentalIllustration } from "@okrenahealth/ui/illustrations/dental-illustration";
import { HealthcareWalletIllustration } from "@okrenahealth/ui/illustrations/healthcare-wallet-illustration";
import { HospitalIllustration } from "@okrenahealth/ui/illustrations/hospital-illustration";
import { ImagingIllustration } from "@okrenahealth/ui/illustrations/imaging-illustration";
import { LaboratoryIllustration } from "@okrenahealth/ui/illustrations/laboratory-illustration";
import { MedicalSupplyIllustration } from "@okrenahealth/ui/illustrations/medical-supply-illustration";
import { PharmacyIllustration } from "@okrenahealth/ui/illustrations/pharmacy-illustration";
import { BrandLoader } from "@okrenahealth/ui/components/brand-loader";
import { cn } from "@okrenahealth/ui/lib/utilities";
import { BRAND_MARK_SOURCE } from "~/config/brand";
import { useStaffSession } from "~/infrastructure/auth/staff-session-provider";
import { PlatformApiError } from "@okrenahealth/platform-api/api-error";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { CheckboxField } from "@okrenahealth/ui/components/checkbox-field";
import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { FormMessage } from "@okrenahealth/ui/components/form-message";
import { FormSection } from "@okrenahealth/ui/components/form-section";
import { BrandMark } from "@okrenahealth/ui/components/brand-mark";
import {
  NoticeBanner,
  StateNotice,
} from "@okrenahealth/ui/components/notice-banner";
import { HintText } from "@okrenahealth/ui/components/hint-text";
import { OnboardingLayout } from "@okrenahealth/ui/components/onboarding-layout";
import { OnboardingProgress } from "@okrenahealth/ui/components/onboarding-progress";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { StepUpDialog } from "@okrenahealth/ui/components/step-up-dialog";
import { StatusLabel } from "@okrenahealth/ui/components/status-label";
import { TextAreaField } from "@okrenahealth/ui/components/text-area-field";
import { WeekdayPicker } from "@okrenahealth/ui/components/weekday-picker";
import { TextField } from "@okrenahealth/ui/components/text-field";
import { BRAND_LOGO_SOURCE, BRAND_NAME } from "~/config/brand";
import { APPLICATION_ROUTES } from "~/config/application-routes";
import {
  ORGANIZATION_REGISTRATION_LIMITS,
  REGISTRATION_CHECKLIST_ITEMS,
  REGISTRATION_ERROR_MESSAGES,
  REGISTRATION_FIELD_IDENTIFIER_PREFIX,
  REGISTRATION_FIELD_NAMES_BY_PATH,
  REGISTRATION_FIELD_ORDER,
  REGISTRATION_ORGANIZATION_TYPE_OPTIONS,
  type RegistrationFieldName,
} from "~/features/organization-registration/config/organization-registration";
import {
  useCreateOrganizationMutation,
  useLocalGovernmentAreasQuery,
  useReferenceStatesQuery,
} from "~/features/organization-registration/hooks/use-organization-registration";
import {
  organizationRegistrationFormSchema,
  type CreatedOrganization,
} from "~/features/organization-registration/schemas/organization-registration-schemas";
import { STAFF_AUTHENTICATOR_CONFIGURATION } from "~/features/staff-auth/config/staff-sign-in";
import { useStepUpProtection } from "~/features/staff-auth/hooks/use-step-up-protection";
import type { StaffIdentity } from "~/features/staff-auth/types/staff-identity";

type ChecklistName = (typeof REGISTRATION_CHECKLIST_ITEMS)[number]["name"];

type Step = "organisation" | "branches" | "products" | "checks";

const STEPS: readonly Step[] = [
  "organisation",
  "branches",
  "products",
  "checks",
];

const BILLING_CYCLE_OPTIONS = [
  { value: "MONTHLY", label: "Monthly" },
  { value: "QUARTERLY", label: "Quarterly" },
  { value: "ANNUAL", label: "Annual" },
] as const;

const PRODUCT_MONTHLY_PRICE = 100_000;

const REGISTRATION_PRODUCTS = [
  {
    code: "HEALTHSCHEDULE" as const,
    label: "HealthSchedule",
    description: "Hospital & clinic management",
    illustration: HospitalIllustration,
  },
  {
    code: "DENTALFLOW" as const,
    label: "DentalFlow",
    description: "Dental clinic management",
    illustration: DentalIllustration,
  },
  {
    code: "LABCONNECT" as const,
    label: "LabConnect",
    description: "Laboratory operations",
    illustration: LaboratoryIllustration,
  },
  {
    code: "PHARMADESK" as const,
    label: "PharmaDesk",
    description: "Pharmacy operations",
    illustration: PharmacyIllustration,
  },
  {
    code: "IMAGINGHUB" as const,
    label: "ImagingHub",
    description: "Diagnostic imaging",
    illustration: ImagingIllustration,
  },
  {
    code: "MEDSUPPLY" as const,
    label: "MedSupply",
    description: "Medical supply management",
    illustration: MedicalSupplyIllustration,
  },
  {
    code: "OKRONAWALLET" as const,
    label: "OkronaWallet",
    description: "Healthcare payments",
    illustration: HealthcareWalletIllustration,
  },
] as const;

type ProductCode = (typeof REGISTRATION_PRODUCTS)[number]["code"];

const WEEKDAY_OPTIONS = [
  { value: "MONDAY", label: "Monday" },
  { value: "TUESDAY", label: "Tuesday" },
  { value: "WEDNESDAY", label: "Wednesday" },
  { value: "THURSDAY", label: "Thursday" },
  { value: "FRIDAY", label: "Friday" },
  { value: "SATURDAY", label: "Saturday" },
  { value: "SUNDAY", label: "Sunday" },
] as const;

type RegistrationBranch = {
  identifier: string;
  facilityName: string;
  facilityType: string;
  facilityLicenceNo: string;
  isMain: boolean;
  address: string;
  stateCode: string;
  lga: string;
  email: string;
  phone: string;
  operatingDays: string[];
  openingTime: string;
  closingTime: string;
};

function createEmptyBranch(isMain: boolean): RegistrationBranch {
  return {
    identifier: crypto.randomUUID(),
    facilityName: "",
    facilityType: "",
    facilityLicenceNo: "",
    isMain,
    address: "",
    stateCode: "",
    lga: "",
    email: "",
    phone: "",
    operatingDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"],
    openingTime: "",
    closingTime: "",
  };
}

const STEP_CONFIG: Record<
  Step,
  { title: string; description: string; fields: RegistrationFieldName[] }
> = {
  organisation: {
    title: "Organisation Details",
    description: "Registration, contact & owner details",
    fields: [
      "legalName",
      "tradingName",
      "type",
      "cacNumber",
      "facilityLicenceNo",
      "email",
      "phone",
      "addressLine",
      "stateCode",
      "lga",
      "ownerFirstName",
      "ownerLastName",
      "ownerEmail",
      "ownerPhone",
    ],
  },
  branches: {
    title: "Branches",
    description: "Locations & head office",
    fields: [],
  },
  products: {
    title: "Products & Subscriptions",
    description: "Product access & billing",
    fields: ["products"],
  },
  checks: {
    title: "Checks",
    description: "Verification before registering",
    fields: ["checklist", "note"],
  },
};

const EMPTY_CHECKLIST: Record<ChecklistName, boolean> = {
  cacVerified: false,
  facilityLicenceVerified: false,
  addressPlausible: false,
  duplicateChecked: false,
};

const FORM_IDENTIFIER = `${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-form`;

function fieldIdentifier(fieldName: RegistrationFieldName): string {
  if (fieldName === "products") {
    return `${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-product-${REGISTRATION_PRODUCTS[0].code}`;
  }
  if (fieldName === "checklist") {
    return `${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-checklist-${REGISTRATION_CHECKLIST_ITEMS[0].name}`;
  }
  return `${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-${fieldName}`;
}

function readText(formData: FormData, fieldName: string): string {
  const value = formData.get(fieldName);
  return typeof value === "string" ? value : "";
}

/**
 * Auth-guarded wrapper: redirects to sign-in when not authenticated.
 */
export function RegisterOrganizationPage() {
  const router = useRouter();
  const { staffIdentity, status } = useStaffSession();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(APPLICATION_ROUTES.signIn);
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <BrandLoader
        markSource={BRAND_MARK_SOURCE}
        label="Opening registration"
      />
    );
  }
  if (!staffIdentity) {
    return (
      <BrandLoader
        markSource={BRAND_MARK_SOURCE}
        label="Redirecting to sign in"
      />
    );
  }
  return <RegisterOrganizationForm staffIdentity={staffIdentity} />;
}

/**
 * Full-page multi-step form for Okrena Health staff to register an
 * organisation. Replaces the drawer form with a stepped layout matching
 * the super-admin design.
 */
function RegisterOrganizationForm({
  staffIdentity,
}: {
  staffIdentity: StaffIdentity;
}) {
  const formRouter = useRouter();
  const formReference = useRef<HTMLFormElement>(null);
  const createMutation = useCreateOrganizationMutation(staffIdentity);
  const stepUpProtection = useStepUpProtection();

  const [currentStep, setCurrentStep] = useState<Step>("organisation");
  const [completedSteps, setCompletedSteps] = useState<Set<Step>>(new Set());
  const [organizationType, setOrganizationType] = useState("");
  const [branches, setBranches] = useState<RegistrationBranch[]>([
    createEmptyBranch(true),
  ]);
  const [stateCode, setStateCode] = useState("");
  const [localGovernmentArea, setLocalGovernmentArea] = useState("");
  const [products, setProducts] = useState<ProductCode[]>([]);
  const [billingCycle, setBillingCycle] = useState("MONTHLY");
  const [discountPercent, setDiscountPercent] = useState("");
  const [subscriptionStartDate, setSubscriptionStartDate] = useState("");
  const [subscriptionEndDate, setSubscriptionEndDate] = useState("");
  const [checklist, setChecklist] = useState(EMPTY_CHECKLIST);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RegistrationFieldName, string>>
  >({});
  const [createdOrganization, setCreatedOrganization] =
    useState<CreatedOrganization | null>(null);

  const statesQuery = useReferenceStatesQuery(true);
  const localGovernmentAreasQuery = useLocalGovernmentAreasQuery(stateCode);

  const isBusy = createMutation.isPending || stepUpProtection.isAwaitingCode;
  const apiError = createMutation.error;
  const formError =
    apiError && !stepUpProtection.isAwaitingCode
      ? apiError instanceof PlatformApiError &&
        apiError.code === "ORGANIZATION_EXISTS"
        ? REGISTRATION_ERROR_MESSAGES.organizationExists
        : apiError.message
      : "";

  function clearFieldError(fieldName: RegistrationFieldName) {
    if (!fieldErrors[fieldName]) return;
    setFieldErrors((errors) => {
      const remainingErrors = { ...errors };
      delete remainingErrors[fieldName];
      return remainingErrors;
    });
  }

  function showFieldErrors(
    errors: Partial<Record<RegistrationFieldName, string>>
  ) {
    setFieldErrors(errors);
    const firstInvalidField = REGISTRATION_FIELD_ORDER.find(
      (fieldName) => errors[fieldName]
    );
    if (firstInvalidField) {
      document.getElementById(fieldIdentifier(firstInvalidField))?.focus();
    }
  }

  function collectFormData(): Record<string, string> {
    const formData = formReference.current
      ? new FormData(formReference.current)
      : new FormData();
    return {
      legalName: readText(formData, "legalName"),
      tradingName: readText(formData, "tradingName"),
      cacNumber: readText(formData, "cacNumber"),
      facilityLicenceNo: readText(formData, "facilityLicenceNo"),
      email: readText(formData, "email"),
      phone: readText(formData, "phone"),
      addressLine: readText(formData, "addressLine"),
      ownerFirstName: readText(formData, "ownerFirstName"),
      ownerLastName: readText(formData, "ownerLastName"),
      ownerEmail: readText(formData, "ownerEmail"),
      ownerPhone: readText(formData, "ownerPhone"),
      note: readText(formData, "note"),
    };
  }

  function validateCurrentStep(): boolean {
    const stepFields = STEP_CONFIG[currentStep].fields;
    const formValues = collectFormData();

    const partialData = {
      legalName: formValues.legalName,
      tradingName: formValues.tradingName,
      type: organizationType,
      cacNumber: formValues.cacNumber,
      facilityLicenceNo: formValues.facilityLicenceNo,
      email: formValues.email,
      phone: formValues.phone,
      addressLine: formValues.addressLine,
      city: "",
      stateCode,
      lga: localGovernmentArea,
      products,
      ownerFirstName: formValues.ownerFirstName,
      ownerLastName: formValues.ownerLastName,
      ownerEmail: formValues.ownerEmail,
      ownerPhone: formValues.ownerPhone,
      checklist,
      note: formValues.note,
    };

    const result = organizationRegistrationFormSchema.safeParse(partialData);
    if (!result.success) {
      const errors: Partial<Record<RegistrationFieldName, string>> = {};
      for (const issue of result.error.issues) {
        const fieldName = issue.path[0] as RegistrationFieldName;
        if (stepFields.includes(fieldName)) {
          errors[fieldName] ??= issue.message;
        }
      }
      if (Object.keys(errors).length > 0) {
        showFieldErrors(errors);
        return false;
      }
    }
    return true;
  }

  function handleContinue() {
    if (!validateCurrentStep()) return;
    setFieldErrors({});
    setCompletedSteps((previous) => new Set([...previous, currentStep]));
    const stepIndex = STEPS.indexOf(currentStep);
    const nextStep = STEPS[stepIndex + 1];
    if (nextStep) setCurrentStep(nextStep);
  }

  function handlePrevious() {
    const stepIndex = STEPS.indexOf(currentStep);
    const previousStep = STEPS[stepIndex - 1];
    if (previousStep) setCurrentStep(previousStep);
  }

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (!validateCurrentStep()) return;
    setFieldErrors({});

    const formValues = collectFormData();
    const result = organizationRegistrationFormSchema.safeParse({
      legalName: formValues.legalName,
      tradingName: formValues.tradingName,
      type: organizationType,
      cacNumber: formValues.cacNumber,
      facilityLicenceNo: formValues.facilityLicenceNo,
      email: formValues.email,
      phone: formValues.phone,
      addressLine: formValues.addressLine,
      city: "",
      stateCode,
      lga: localGovernmentArea,
      products,
      ownerFirstName: formValues.ownerFirstName,
      ownerLastName: formValues.ownerLastName,
      ownerEmail: formValues.ownerEmail,
      ownerPhone: formValues.ownerPhone,
      checklist,
      note: formValues.note,
    });

    if (!result.success) {
      const errors: Partial<Record<RegistrationFieldName, string>> = {};
      for (const issue of result.error.issues) {
        const fieldName = issue.path[0] as RegistrationFieldName;
        errors[fieldName] ??= issue.message;
      }
      showFieldErrors(errors);
      return;
    }

    const details = result.data;
    await stepUpProtection.runProtected({
      description: `register ${details.legalName}`,
      run: async () => {
        try {
          setCreatedOrganization(await createMutation.mutateAsync(details));
          setCompletedSteps(new Set(STEPS));
        } catch (error) {
          if (error instanceof PlatformApiError) {
            const errors: Partial<Record<RegistrationFieldName, string>> = {};
            for (const [path, message] of Object.entries(error.fieldErrors)) {
              const fieldName =
                REGISTRATION_FIELD_NAMES_BY_PATH[path] ??
                REGISTRATION_FIELD_NAMES_BY_PATH[path.split(".")[0] ?? ""];
              if (fieldName) errors[fieldName] ??= message;
            }
            if (Object.keys(errors).length > 0) showFieldErrors(errors);
          }
          throw error;
        }
      },
    });
  }

  const progressSteps = STEPS.map((step) => ({
    identifier: step,
    title: STEP_CONFIG[step].title,
    description: STEP_CONFIG[step].description,
    complete: completedSteps.has(step),
    current: currentStep === step,
    onSelect: createdOrganization
      ? undefined
      : () => setCurrentStep(step as Step),
    href: "#setup-content",
  }));

  const isFirstStep = currentStep === STEPS[0];
  const isLastStep = currentStep === STEPS[STEPS.length - 1];

  return (
    <>
      <OnboardingLayout
        brand={
          <Link
            href={APPLICATION_ROUTES.organizations}
            className="flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label={`${BRAND_NAME} organisation directory`}
          >
            <BrandMark
              source={BRAND_LOGO_SOURCE}
              name={BRAND_NAME}
              size="small"
            />
          </Link>
        }
        progress={
          <OnboardingProgress
            label={`Step ${STEPS.indexOf(currentStep) + 1} of ${STEPS.length}`}
            steps={progressSteps}
          />
        }
        actions={
          !createdOrganization ? (
            <ActionButton
              type="button"
              variant="outline"
              onClick={() => formRouter.push(APPLICATION_ROUTES.organizations)}
            >
              Cancel
            </ActionButton>
          ) : undefined
        }
      >
        {createdOrganization ? (
          <SuccessView
            createdOrganization={createdOrganization}
            onViewOrganization={(organizationId) =>
              formRouter.push(
                `${APPLICATION_ROUTES.organizations}?organization=${organizationId}`
              )
            }
            onRegisterAnother={() => {
              setCreatedOrganization(null);
              setCompletedSteps(new Set());
              setCurrentStep("organisation");
              setOrganizationType("");
              setStateCode("");
              setLocalGovernmentArea("");
              setBranches([createEmptyBranch(true)]);
              setProducts([]);
              setBillingCycle("MONTHLY");
              setDiscountPercent("");
              setSubscriptionStartDate("");
              setSubscriptionEndDate("");
              setChecklist(EMPTY_CHECKLIST);
              setFieldErrors({});
              createMutation.reset();
              formReference.current?.reset();
            }}
          />
        ) : (
          <div className="flex flex-col gap-10">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Register an organisation
              </h1>
              <p className="mt-2 text-muted-foreground">
                For a facility Okrena Health has spoken to and checked. It is
                active at once, and its owner finishes setting it up.
              </p>
            </div>

            <form
              id={FORM_IDENTIFIER}
              ref={formReference}
              className="flex flex-col gap-6"
              noValidate
              onSubmit={(formEvent) => void handleSubmit(formEvent)}
            >
              {formError && <FormMessage tone="error">{formError}</FormMessage>}

              {currentStep === "organisation" && (
                <ContentPanel
                  elevation="flat"
                  spacing="comfortable"
                  className="border-0 bg-surface-form shadow-none"
                  contentClassName="gap-9"
                >
                  <FormSection
                    title="Organisation Details"
                    description="Provide the basic information about the organization and the type of healthcare services it offers."
                  >
                    <TextField
                      id={fieldIdentifier("legalName")}
                      name="legalName"
                      label="Legal name"
                      className="sm:col-span-2"
                      placeholder="St. Sample Private Hospital"
                      autoComplete="off"
                      maxLength={
                        ORGANIZATION_REGISTRATION_LIMITS.organizationName
                      }
                      required
                      error={fieldErrors.legalName}
                      onChange={() => clearFieldError("legalName")}
                    />
                    <TextField
                      id={fieldIdentifier("tradingName")}
                      name="tradingName"
                      label="Trading name (if different from legal name)"
                      autoComplete="off"
                      maxLength={
                        ORGANIZATION_REGISTRATION_LIMITS.organizationName
                      }
                      error={fieldErrors.tradingName}
                      onChange={() => clearFieldError("tradingName")}
                    />
                    <SelectField
                      id={fieldIdentifier("type")}
                      label="Facility type"
                      placeholder="Private hospital"
                      options={REGISTRATION_ORGANIZATION_TYPE_OPTIONS}
                      value={organizationType}
                      required
                      error={fieldErrors.type}
                      onValueChange={(value) => {
                        setOrganizationType(value);
                        clearFieldError("type");
                      }}
                    />
                  </FormSection>

                  <FormSection
                    title="Registration & Licensing"
                    description="Provide your organisations business registration and facility licensing details."
                  >
                    <TextField
                      id={fieldIdentifier("cacNumber")}
                      name="cacNumber"
                      label="CAC number"
                      placeholder="RC 12345"
                      autoComplete="off"
                      required
                      error={fieldErrors.cacNumber}
                      onChange={() => clearFieldError("cacNumber")}
                    />
                    <TextField
                      id={fieldIdentifier("facilityLicenceNo")}
                      name="facilityLicenceNo"
                      label="Facility license number"
                      placeholder="PH-123456"
                      autoComplete="off"
                      maxLength={
                        ORGANIZATION_REGISTRATION_LIMITS.facilityLicenceNumber
                      }
                      required
                      error={fieldErrors.facilityLicenceNo}
                      onChange={() => clearFieldError("facilityLicenceNo")}
                    />
                  </FormSection>

                  <FormSection
                    title="Contact & Location"
                    description="Provide your organisations official contact information and primary address."
                  >
                    <TextField
                      id={fieldIdentifier("email")}
                      name="email"
                      type="email"
                      label="Email"
                      placeholder="email@sampleprivatehospital.com"
                      autoComplete="off"
                      maxLength={ORGANIZATION_REGISTRATION_LIMITS.emailAddress}
                      required
                      error={fieldErrors.email}
                      onChange={() => clearFieldError("email")}
                    />
                    <TextField
                      id={fieldIdentifier("phone")}
                      name="phone"
                      type="tel"
                      label="Phone number"
                      placeholder="08012345678"
                      autoComplete="off"
                      required
                      error={fieldErrors.phone}
                      onChange={() => clearFieldError("phone")}
                    />
                    <TextField
                      id={fieldIdentifier("addressLine")}
                      name="addressLine"
                      label="Facility address"
                      placeholder="No. 1 Sample Address Sample Way"
                      className="sm:col-span-2"
                      autoComplete="off"
                      maxLength={ORGANIZATION_REGISTRATION_LIMITS.addressLine}
                      required
                      error={fieldErrors.addressLine}
                      onChange={() => clearFieldError("addressLine")}
                    />
                    <SelectField
                      id={fieldIdentifier("stateCode")}
                      label="State"
                      placeholder={
                        statesQuery.isPending ? "Loading states…" : "Lagos"
                      }
                      options={(statesQuery.data ?? []).map((state) => ({
                        value: state.code,
                        label: state.name,
                      }))}
                      value={stateCode}
                      disabled={statesQuery.isPending || statesQuery.isError}
                      required
                      error={
                        fieldErrors.stateCode ??
                        (statesQuery.isError
                          ? statesQuery.error.message
                          : undefined)
                      }
                      onValueChange={(value) => {
                        setStateCode(value);
                        setLocalGovernmentArea("");
                        clearFieldError("stateCode");
                        clearFieldError("lga");
                      }}
                    />
                    <SelectField
                      id={fieldIdentifier("lga")}
                      label="LGA"
                      placeholder={
                        stateCode === ""
                          ? "Choose a state first"
                          : localGovernmentAreasQuery.isPending
                            ? "Loading…"
                            : "Ibekon"
                      }
                      options={(localGovernmentAreasQuery.data ?? []).map(
                        (areaName) => ({ value: areaName, label: areaName })
                      )}
                      value={localGovernmentArea}
                      disabled={
                        stateCode === "" ||
                        localGovernmentAreasQuery.isPending ||
                        localGovernmentAreasQuery.isError
                      }
                      error={
                        fieldErrors.lga ??
                        (localGovernmentAreasQuery.isError
                          ? localGovernmentAreasQuery.error.message
                          : undefined)
                      }
                      onValueChange={(value) => {
                        setLocalGovernmentArea(value);
                        clearFieldError("lga");
                      }}
                    />
                    {statesQuery.isError && (
                      <div className="sm:col-span-2">
                        <ActionButton
                          type="button"
                          variant="outline"
                          size="small"
                          onClick={() => void statesQuery.refetch()}
                        >
                          Load the states again
                        </ActionButton>
                      </div>
                    )}
                  </FormSection>

                  <FormSection
                    title="Organisation Owner"
                    description="Provide the details of the individual responsible for the organisation."
                  >
                    <TextField
                      id={fieldIdentifier("ownerFirstName")}
                      name="ownerFirstName"
                      label="First name"
                      placeholder="John"
                      autoComplete="off"
                      maxLength={ORGANIZATION_REGISTRATION_LIMITS.ownerNamePart}
                      required
                      error={fieldErrors.ownerFirstName}
                      onChange={() => clearFieldError("ownerFirstName")}
                    />
                    <TextField
                      id={fieldIdentifier("ownerLastName")}
                      name="ownerLastName"
                      label="Last name"
                      placeholder="Doe"
                      autoComplete="off"
                      maxLength={ORGANIZATION_REGISTRATION_LIMITS.ownerNamePart}
                      required
                      error={fieldErrors.ownerLastName}
                      onChange={() => clearFieldError("ownerLastName")}
                    />
                    <TextField
                      id={fieldIdentifier("ownerEmail")}
                      name="ownerEmail"
                      type="email"
                      label="Email"
                      placeholder="plus@sampleprivatehospital.com"
                      autoComplete="off"
                      maxLength={ORGANIZATION_REGISTRATION_LIMITS.emailAddress}
                      required
                      error={fieldErrors.ownerEmail}
                      onChange={() => clearFieldError("ownerEmail")}
                    />
                    <TextField
                      id={fieldIdentifier("ownerPhone")}
                      name="ownerPhone"
                      type="tel"
                      label="Phone number"
                      placeholder="08112345678"
                      autoComplete="off"
                      error={fieldErrors.ownerPhone}
                      onChange={() => clearFieldError("ownerPhone")}
                    />
                  </FormSection>
                </ContentPanel>
              )}

              {currentStep === "branches" && (
                <BranchesPanel
                  branches={branches}
                  statesQuery={statesQuery}
                  onBranchesChange={setBranches}
                  organizationTypeOptions={
                    REGISTRATION_ORGANIZATION_TYPE_OPTIONS
                  }
                />
              )}

              {currentStep === "products" && (
                <ContentPanel
                  elevation="flat"
                  spacing="comfortable"
                  className="border-0 bg-surface-form shadow-none"
                  contentClassName="gap-9"
                >
                  <FormSection
                    title="Product Access"
                    description="Switched on as soon as the organisation is registered. Choose up to three."
                  >
                    <div className="flex flex-col gap-3 sm:col-span-2">
                      <div
                        role="group"
                        aria-label="Product Access"
                        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                      >
                        {REGISTRATION_PRODUCTS.map((product) => {
                          const isSelected = products.includes(product.code);
                          const ProductIllustration = product.illustration;

                          function toggleProduct() {
                            setProducts((current) =>
                              isSelected
                                ? current.filter(
                                    (code) => code !== product.code
                                  )
                                : [...current, product.code]
                            );
                            clearFieldError("products");
                          }

                          return (
                            <div
                              key={product.code}
                              className="contents"
                              onClick={(
                                event: React.MouseEvent<HTMLDivElement>
                              ) => {
                                const targetElement =
                                  event.target as HTMLElement;
                                if (
                                  !targetElement.closest(
                                    'button[role="checkbox"]'
                                  )
                                ) {
                                  toggleProduct();
                                }
                              }}
                            >
                              <CheckboxField
                                id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-product-${product.code}`}
                                label={
                                  <span className="flex flex-1 items-start gap-3">
                                    <ProductIllustration
                                      className="size-12 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span className="flex flex-col gap-0.5">
                                      <span className="text-sm font-medium leading-5">
                                        {product.label}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        {product.description}
                                      </span>
                                      <span className="mt-2 text-sm font-semibold">
                                        ₦ 100,000 / month
                                      </span>
                                    </span>
                                  </span>
                                }
                                checked={isSelected}
                                onCheckedChange={toggleProduct}
                                className={cn(
                                  "cursor-pointer rounded-lg border p-4 transition-colors hover:border-ring",
                                  "[&>div:first-child]:flex-row-reverse [&>div:first-child]:items-start [&>div:first-child>label]:flex-1",
                                  isSelected
                                    ? "border-2 border-primary"
                                    : "border-border"
                                )}
                              />
                            </div>
                          );
                        })}
                      </div>
                      {fieldErrors.products && (
                        <FormMessage tone="error">
                          {fieldErrors.products}
                        </FormMessage>
                      )}
                    </div>
                  </FormSection>

                  <FormSection
                    title="Billing Configuration"
                    description="Set how the organisation is billed for the products it uses."
                  >
                    <SelectField
                      id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-billing-cycle`}
                      label="Billing Cycle"
                      required
                      value={billingCycle}
                      onValueChange={setBillingCycle}
                      options={BILLING_CYCLE_OPTIONS}
                      placeholder="Monthly"
                    />
                    <TextField
                      id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-discount`}
                      label="Discount (%)"
                      type="number"
                      min="0"
                      max="100"
                      value={discountPercent}
                      onChange={(event) =>
                        setDiscountPercent(event.target.value)
                      }
                      placeholder="Number"
                    />
                    <TextField
                      id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-subscription-start-date`}
                      label="Subscription Start Date"
                      type="date"
                      value={subscriptionStartDate}
                      onChange={(event) =>
                        setSubscriptionStartDate(event.target.value)
                      }
                    />
                    <TextField
                      id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-subscription-end-date`}
                      label="Subscription End Date"
                      type="date"
                      value={subscriptionEndDate}
                      onChange={(event) =>
                        setSubscriptionEndDate(event.target.value)
                      }
                    />
                  </FormSection>

                  {products.length > 0 && (
                    <div className="flex items-center justify-between gap-4 rounded-lg bg-[#FFFCF5] px-6 py-5 sm:col-span-2">
                      <div className="flex flex-col gap-1">
                        <p className="font-semibold">
                          Estimated subscription total
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {BILLING_CYCLE_OPTIONS.find(
                            (option) => option.value === billingCycle
                          )?.label ?? "Monthly"}{" "}
                          · {products.length}{" "}
                          {products.length === 1
                            ? "selected product"
                            : "selected products"}
                        </p>
                      </div>
                      <p className="shrink-0 text-xl font-bold">
                        ₦{" "}
                        {(
                          products.length * PRODUCT_MONTHLY_PRICE
                        ).toLocaleString("en-NG")}{" "}
                        / month
                      </p>
                    </div>
                  )}
                </ContentPanel>
              )}

              {currentStep === "checks" && (
                <>
                  <ContentPanel
                    elevation="flat"
                    spacing="comfortable"
                    className="border-0 bg-surface-form shadow-none"
                    contentClassName="gap-9"
                  >
                    <FormSection
                      title="Checks"
                      description="Confirm what you checked before registering, as for an approval."
                    >
                      <div
                        role="group"
                        aria-label="Checks"
                        className="flex flex-col gap-3 sm:col-span-2"
                      >
                        {REGISTRATION_CHECKLIST_ITEMS.map((item) => (
                          <CheckboxField
                            key={item.name}
                            id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-checklist-${item.name}`}
                            label={item.label}
                            required
                            checked={checklist[item.name]}
                            onCheckedChange={(checked) => {
                              setChecklist((current) => ({
                                ...current,
                                [item.name]: checked,
                              }));
                              clearFieldError("checklist");
                            }}
                          />
                        ))}
                        {fieldErrors.checklist && (
                          <FormMessage tone="error">
                            {fieldErrors.checklist}
                          </FormMessage>
                        )}
                      </div>
                      <TextAreaField
                        id={fieldIdentifier("note")}
                        name="note"
                        label="How you checked"
                        description="Kept in the organisation's history for other staff."
                        className="sm:col-span-2"
                        maxLength={
                          ORGANIZATION_REGISTRATION_LIMITS.noteMaximumLength
                        }
                        error={fieldErrors.note}
                        onChange={() => clearFieldError("note")}
                      />
                    </FormSection>
                  </ContentPanel>

                  <NoticeBanner tone="information" title="Before you register">
                    <HintText>
                      The organisation is active as soon as you register it,
                      with one &ldquo;Head office&rdquo; branch at this address.
                      A step asks for an authenticator code.
                    </HintText>
                  </NoticeBanner>
                </>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3">
                {!isFirstStep && (
                  <ActionButton
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    leadingIcon={<ChevronLeftIcon />}
                    disabled={isBusy}
                    onClick={handlePrevious}
                  >
                    Previous
                  </ActionButton>
                )}
                {isLastStep ? (
                  <ActionButton
                    type="submit"
                    className="rounded-full"
                    isLoading={createMutation.isPending}
                    loadingText="Registering organisation"
                  >
                    Register and send invitation
                  </ActionButton>
                ) : (
                  <ActionButton
                    type="button"
                    className="rounded-full"
                    trailingIcon={<ChevronRightIcon />}
                    onClick={handleContinue}
                  >
                    Save and continue
                  </ActionButton>
                )}
              </div>
            </form>
          </div>
        )}
      </OnboardingLayout>

      <StepUpDialog
        {...stepUpProtection.dialog}
        completingLabel="Registering organisation"
        authenticatorCodeLength={STAFF_AUTHENTICATOR_CONFIGURATION.codeLength}
        recoveryCodeMaximumLength={
          STAFF_AUTHENTICATOR_CONFIGURATION.recoveryCodeMaximumLength
        }
      />
    </>
  );
}

function BranchLgaSelect({
  branch,
  error,
  onValueChange,
}: {
  branch: RegistrationBranch;
  error: string | undefined;
  onValueChange: (value: string) => void;
}) {
  const lgaQuery = useLocalGovernmentAreasQuery(branch.stateCode);
  return (
    <SelectField
      id={`reg-branch-lga-${branch.identifier}`}
      label="LGA"
      placeholder={
        branch.stateCode === ""
          ? "Choose a state first"
          : lgaQuery.isPending
            ? "Loading…"
            : "Mushin"
      }
      options={(lgaQuery.data ?? []).map((areaName) => ({
        value: areaName,
        label: areaName,
      }))}
      value={branch.lga}
      disabled={
        branch.stateCode === "" || lgaQuery.isPending || lgaQuery.isError
      }
      required
      error={error}
      onValueChange={onValueChange}
    />
  );
}

function BranchesPanel({
  branches,
  statesQuery,
  onBranchesChange,
  organizationTypeOptions,
}: {
  branches: RegistrationBranch[];
  statesQuery: ReturnType<typeof useReferenceStatesQuery>;
  onBranchesChange: (branches: RegistrationBranch[]) => void;
  organizationTypeOptions: { value: string; label: string }[];
}) {
  function updateBranch(
    identifier: string,
    changes: Partial<RegistrationBranch>
  ) {
    onBranchesChange(
      branches.map((branch) =>
        branch.identifier === identifier ? { ...branch, ...changes } : branch
      )
    );
  }

  function makeMain(identifier: string) {
    onBranchesChange(
      branches.map((branch) => ({
        ...branch,
        isMain: branch.identifier === identifier,
      }))
    );
  }

  function removeBranch(identifier: string) {
    const remaining = branches.filter(
      (branch) => branch.identifier !== identifier
    );
    if (remaining.length > 0 && !remaining.some((branch) => branch.isMain)) {
      remaining[0] = { ...remaining[0], isMain: true };
    }
    onBranchesChange(remaining);
  }

  return (
    <div className="flex flex-col gap-6">
      {branches.map((branch, index) => {
        const heading = branch.facilityName.trim() || `Branch ${index + 1}`;
        return (
          <ContentPanel
            key={branch.identifier}
            elevation="flat"
            spacing="comfortable"
            className="border-0 bg-surface-form shadow-none"
            contentClassName="gap-9"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2">
                  <h2 className="text-base font-semibold">{heading}</h2>
                  {branch.isMain && (
                    <StatusLabel
                      label="Main Branch"
                      tone="highlight"
                      icon={PrimaryIcon}
                      className="border-transparent bg-gold text-white"
                    />
                  )}
                </span>
                {branches.length > 1 && (
                  <ActionButton
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${heading}`}
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeBranch(branch.identifier)}
                  >
                    <DeleteIcon aria-hidden="true" />
                  </ActionButton>
                )}
              </div>
              <div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                <TextField
                  id={`reg-branch-name-${branch.identifier}`}
                  label="Facility name"
                  className="sm:col-span-2"
                  placeholder="St. Sample Private Hospital"
                  required
                  value={branch.facilityName}
                  onChange={(changeEvent) =>
                    updateBranch(branch.identifier, {
                      facilityName: changeEvent.target.value,
                    })
                  }
                />
                <SelectField
                  id={`reg-branch-type-${branch.identifier}`}
                  label="Facility type"
                  placeholder="Private hospital"
                  required
                  options={organizationTypeOptions}
                  value={branch.facilityType}
                  onValueChange={(value) =>
                    updateBranch(branch.identifier, { facilityType: value })
                  }
                />
                <TextField
                  id={`reg-branch-licence-${branch.identifier}`}
                  label="Facility license number"
                  placeholder="PH-123456"
                  value={branch.facilityLicenceNo}
                  onChange={(changeEvent) =>
                    updateBranch(branch.identifier, {
                      facilityLicenceNo: changeEvent.target.value,
                    })
                  }
                />
              </div>
              {branches.length > 1 && (
                <div className="mt-4">
                  <CheckboxField
                    id={`reg-branch-main-${branch.identifier}`}
                    label="Set as main branch"
                    checked={branch.isMain}
                    onCheckedChange={(checked) => {
                      if (checked) makeMain(branch.identifier);
                    }}
                  />
                </div>
              )}
            </div>

            <FormSection
              title="Contact & Location"
              description="Review the branch's physical address and contact information."
            >
              <TextField
                id={`reg-branch-address-${branch.identifier}`}
                label="Facility address"
                className="sm:col-span-2"
                placeholder="No. 1 Sample Address Sample Way"
                required
                value={branch.address}
                onChange={(changeEvent) =>
                  updateBranch(branch.identifier, {
                    address: changeEvent.target.value,
                  })
                }
              />
              <SelectField
                id={`reg-branch-state-${branch.identifier}`}
                label="State"
                placeholder={
                  statesQuery.isPending ? "Loading states…" : "Lagos"
                }
                options={(statesQuery.data ?? []).map((state) => ({
                  value: state.code,
                  label: state.name,
                }))}
                value={branch.stateCode}
                disabled={statesQuery.isPending || statesQuery.isError}
                required
                onValueChange={(value) =>
                  updateBranch(branch.identifier, { stateCode: value, lga: "" })
                }
              />
              <BranchLgaSelect
                branch={branch}
                error={undefined}
                onValueChange={(value) =>
                  updateBranch(branch.identifier, { lga: value })
                }
              />
              <TextField
                id={`reg-branch-email-${branch.identifier}`}
                type="email"
                label="Email"
                placeholder="email@sampleprivatehospital.com"
                required
                value={branch.email}
                onChange={(changeEvent) =>
                  updateBranch(branch.identifier, {
                    email: changeEvent.target.value,
                  })
                }
              />
              <TextField
                id={`reg-branch-phone-${branch.identifier}`}
                type="tel"
                label="Phone number"
                placeholder="08012345678"
                required
                value={branch.phone}
                onChange={(changeEvent) =>
                  updateBranch(branch.identifier, {
                    phone: changeEvent.target.value,
                  })
                }
              />
            </FormSection>

            <FormSection
              title="Operating Schedule"
              description="Specify the days and hours this branch operates."
            >
              <WeekdayPicker
                id={`reg-branch-days-${branch.identifier}`}
                className="sm:col-span-2"
                legend="Operating days"
                required
                days={WEEKDAY_OPTIONS}
                value={branch.operatingDays}
                onValueChange={(days) =>
                  updateBranch(branch.identifier, { operatingDays: days })
                }
              />
              <TextField
                id={`reg-branch-open-${branch.identifier}`}
                type="time"
                label="Opening time"
                placeholder="06:00am"
                required
                value={branch.openingTime}
                onChange={(changeEvent) =>
                  updateBranch(branch.identifier, {
                    openingTime: changeEvent.target.value,
                  })
                }
              />
              <TextField
                id={`reg-branch-close-${branch.identifier}`}
                type="time"
                label="Closing time"
                placeholder="12:00am"
                required
                value={branch.closingTime}
                onChange={(changeEvent) =>
                  updateBranch(branch.identifier, {
                    closingTime: changeEvent.target.value,
                  })
                }
              />
            </FormSection>
          </ContentPanel>
        );
      })}

      <div>
        <ActionButton
          type="button"
          variant="outline"
          className="rounded-full"
          leadingIcon={<AddIcon />}
          onClick={() =>
            onBranchesChange([...branches, createEmptyBranch(false)])
          }
        >
          Add branch
        </ActionButton>
      </div>
    </div>
  );
}

function SuccessView({
  createdOrganization,
  onViewOrganization,
  onRegisterAnother,
}: {
  createdOrganization: CreatedOrganization;
  onViewOrganization: (organizationId: string) => void;
  onRegisterAnother: () => void;
}) {
  const ownerInvitation = createdOrganization.ownerInvitation;
  return (
    <StateNotice tone="success" title="The owner's invitation is on its way">
      <p>
        We emailed {ownerInvitation.firstName} {ownerInvitation.lastName}
        {ownerInvitation.email ? ` at ${ownerInvitation.email}` : ""}. The link
        works for 7 days. They set a password, accept the policies, then sign in
        to finish setting up the organisation.
      </p>
      <p className="mt-2">
        You can resend the invitation or send it to someone else from the
        organisation&rsquo;s page.
      </p>
      <div className="mt-6 flex gap-3">
        <ActionButton
          type="button"
          variant="outline"
          onClick={onRegisterAnother}
        >
          Register another organisation
        </ActionButton>
        <ActionButton
          type="button"
          onClick={() => onViewOrganization(createdOrganization.id)}
        >
          View organisation
        </ActionButton>
      </div>
    </StateNotice>
  );
}
