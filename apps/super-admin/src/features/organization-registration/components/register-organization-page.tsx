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
import { DatePickerField } from "@okrenahealth/ui/components/date-picker-field";
import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { FormMessage } from "@okrenahealth/ui/components/form-message";
import { FormSection } from "@okrenahealth/ui/components/form-section";
import { BrandMark } from "@okrenahealth/ui/components/brand-mark";
import { BeforeYouRegisterNotice } from "~/features/organization-registration/components/before-you-register-notice";
import { StatusLabel } from "@okrenahealth/ui/components/status-label";
import { OnboardingLayout } from "@okrenahealth/ui/components/onboarding-layout";
import { OnboardingProgress } from "@okrenahealth/ui/components/onboarding-progress";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { FeedbackDialog } from "@okrenahealth/ui/components/feedback-dialog";
import { StepUpDialog } from "@okrenahealth/ui/components/step-up-dialog";
import { TextAreaField } from "@okrenahealth/ui/components/text-area-field";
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
  createdOrganizationSchema,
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
  };
}

/**
 * The Branches step as the API takes it, dropping the blank rows the step
 * starts with. A branch carries no licence number, so that field stays in the
 * form for the staff member's own reference.
 */
function toRegistrationBranches(branches: RegistrationBranch[]) {
  return branches
    .filter((branch) => branch.facilityName.trim() !== "")
    .map((branch) => ({
      name: branch.facilityName,
      ...(branch.facilityType ? { type: branch.facilityType } : {}),
      addressLine: branch.address,
      stateCode: branch.stateCode,
      lga: branch.lga,
      email: branch.email,
      phone: branch.phone,
    }));
}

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
      "city",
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
const DRAFT_STORAGE_KEY = "organization-registration-draft";
const CREATED_ORGANIZATION_KEY = "organization-registration-result";

type RegistrationFormDraft = {
  legalName: string;
  tradingName: string;
  cacNumber: string;
  facilityLicenceNo: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  ownerFirstName: string;
  ownerLastName: string;
  ownerEmail: string;
  ownerPhone: string;
  note: string;
  organizationType: string;
  stateCode: string;
  localGovernmentArea: string;
  branches: RegistrationBranch[];
  products: ProductCode[];
  billingCycle: string;
  discountPercent: string;
  subscriptionStartDate: string;
  subscriptionEndDate: string;
  checklist: Record<ChecklistName, boolean>;
};

function clearRegistrationDraft() {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // localStorage unavailable — ignore
  }
}

function fieldIdentifier(fieldName: RegistrationFieldName): string {
  if (fieldName === "products") {
    return `${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-product-${REGISTRATION_PRODUCTS[0].code}`;
  }
  if (fieldName === "checklist") {
    return `${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-checklist-${REGISTRATION_CHECKLIST_ITEMS[0].name}`;
  }
  return `${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-${fieldName}`;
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
  const isInitialSaveRun = useRef(true);
  const createMutation = useCreateOrganizationMutation(staffIdentity);
  const stepUpProtection = useStepUpProtection();

  const [currentStep, setCurrentStep] = useState<Step>("organisation");
  const [completedSteps, setCompletedSteps] = useState<Set<Step>>(new Set());
  const [branches, setBranches] = useState<RegistrationBranch[]>([
    createEmptyBranch(true),
  ]);

  // Organisation step — text fields kept in state so values survive step navigation
  const [legalName, setLegalName] = useState("");
  const [tradingName, setTradingName] = useState("");
  const [cacNumber, setCacNumber] = useState("");
  const [facilityLicenceNo, setFacilityLicenceNo] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [ownerFirstName, setOwnerFirstName] = useState("");
  const [ownerLastName, setOwnerLastName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");

  // Checks step
  const [note, setNote] = useState("");

  const [organizationType, setOrganizationType] = useState("");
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
  const [createdOrganization, setCreatedOrganizationState] =
    useState<CreatedOrganization | null>(null);

  const setCreatedOrganization = (value: CreatedOrganization | null) => {
    setCreatedOrganizationState(value);
    try {
      if (value) {
        localStorage.setItem(CREATED_ORGANIZATION_KEY, JSON.stringify(value));
      } else {
        localStorage.removeItem(CREATED_ORGANIZATION_KEY);
      }
    } catch {
      // localStorage unavailable — ignore
    }
  };

  // Restore draft and success result on first mount so a refresh does not lose state.
  useEffect(() => {
    try {
      const storedResult = localStorage.getItem(CREATED_ORGANIZATION_KEY);
      if (storedResult) {
        const parsed = createdOrganizationSchema.safeParse(
          JSON.parse(storedResult)
        );
        if (parsed.success) {
          setCreatedOrganization(parsed.data);
          return;
        }
      }
    } catch {
      // corrupted result — ignore
    }
    try {
      const stored = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!stored) return;
      const draft = JSON.parse(stored) as Partial<RegistrationFormDraft>;
      if (draft.legalName) setLegalName(draft.legalName);
      if (draft.tradingName) setTradingName(draft.tradingName);
      if (draft.cacNumber) setCacNumber(draft.cacNumber);
      if (draft.facilityLicenceNo)
        setFacilityLicenceNo(draft.facilityLicenceNo);
      if (draft.email) setEmail(draft.email);
      if (draft.phone) setPhone(draft.phone);
      if (draft.addressLine) setAddressLine(draft.addressLine);
      if (draft.city) setCity(draft.city);
      if (draft.ownerFirstName) setOwnerFirstName(draft.ownerFirstName);
      if (draft.ownerLastName) setOwnerLastName(draft.ownerLastName);
      if (draft.ownerEmail) setOwnerEmail(draft.ownerEmail);
      if (draft.ownerPhone) setOwnerPhone(draft.ownerPhone);
      if (draft.note) setNote(draft.note);
      if (draft.organizationType) setOrganizationType(draft.organizationType);
      if (draft.stateCode) setStateCode(draft.stateCode);
      if (draft.localGovernmentArea)
        setLocalGovernmentArea(draft.localGovernmentArea);
      if (draft.branches?.length) setBranches(draft.branches);
      if (draft.products?.length) setProducts(draft.products);
      if (draft.billingCycle) setBillingCycle(draft.billingCycle);
      if (draft.discountPercent) setDiscountPercent(draft.discountPercent);
      if (draft.subscriptionStartDate)
        setSubscriptionStartDate(draft.subscriptionStartDate);
      if (draft.subscriptionEndDate)
        setSubscriptionEndDate(draft.subscriptionEndDate);
      if (draft.checklist) setChecklist(draft.checklist);
    } catch {
      // corrupted draft — ignore and start fresh
    }
  }, []);

  // Persist draft to localStorage whenever any field changes.
  // Skip the first run so the restore effect above can populate state before we save;
  // otherwise the initial empty state overwrites the saved draft on every mount.
  useEffect(() => {
    if (isInitialSaveRun.current) {
      isInitialSaveRun.current = false;
      return;
    }
    try {
      const draft: RegistrationFormDraft = {
        legalName,
        tradingName,
        cacNumber,
        facilityLicenceNo,
        email,
        phone,
        addressLine,
        city,
        ownerFirstName,
        ownerLastName,
        ownerEmail,
        ownerPhone,
        note,
        organizationType,
        stateCode,
        localGovernmentArea,
        branches,
        products,
        billingCycle,
        discountPercent,
        subscriptionStartDate,
        subscriptionEndDate,
        checklist,
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // localStorage unavailable — ignore
    }
  }, [
    legalName,
    tradingName,
    cacNumber,
    facilityLicenceNo,
    email,
    phone,
    addressLine,
    ownerFirstName,
    ownerLastName,
    ownerEmail,
    ownerPhone,
    note,
    organizationType,
    stateCode,
    localGovernmentArea,
    city,
    branches,
    products,
    billingCycle,
    discountPercent,
    subscriptionStartDate,
    subscriptionEndDate,
    checklist,
  ]);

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
    return {
      legalName,
      tradingName,
      cacNumber,
      facilityLicenceNo,
      email,
      phone,
      addressLine,
      ownerFirstName,
      ownerLastName,
      ownerEmail,
      ownerPhone,
      note,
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
      city,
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

  function startAnotherRegistration() {
    clearRegistrationDraft();
    setCreatedOrganization(null);
    setCompletedSteps(new Set());
    setCurrentStep("organisation");
    setLegalName("");
    setTradingName("");
    setCacNumber("");
    setFacilityLicenceNo("");
    setEmail("");
    setPhone("");
    setAddressLine("");
    setCity("");
    setOwnerFirstName("");
    setOwnerLastName("");
    setOwnerEmail("");
    setOwnerPhone("");
    setNote("");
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
      city,
      stateCode,
      lga: localGovernmentArea,
      branches: toRegistrationBranches(branches),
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
          clearRegistrationDraft();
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

  const currentStepIndex = STEPS.indexOf(currentStep);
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
            label={`Step ${currentStepIndex + 1} of ${STEPS.length}`}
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
                    label="Legal name"
                    className="sm:col-span-2"
                    placeholder="St. Sample Private Hospital"
                    autoComplete="off"
                    maxLength={
                      ORGANIZATION_REGISTRATION_LIMITS.organizationName
                    }
                    required
                    value={legalName}
                    error={fieldErrors.legalName}
                    onChange={(event) => {
                      setLegalName(event.target.value);
                      clearFieldError("legalName");
                    }}
                  />
                  <TextField
                    id={fieldIdentifier("tradingName")}
                    label="Trading name (if different from legal name)"
                    autoComplete="off"
                    maxLength={
                      ORGANIZATION_REGISTRATION_LIMITS.organizationName
                    }
                    value={tradingName}
                    error={fieldErrors.tradingName}
                    onChange={(event) => {
                      setTradingName(event.target.value);
                      clearFieldError("tradingName");
                    }}
                  />
                  <SelectField
                    id={fieldIdentifier("type")}
                    label="Facility type"
                    placeholder="Choose the type of facility"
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
                    label="CAC number"
                    placeholder="RC 12345"
                    autoComplete="off"
                    required
                    value={cacNumber}
                    error={fieldErrors.cacNumber}
                    onChange={(event) => {
                      setCacNumber(event.target.value);
                      clearFieldError("cacNumber");
                    }}
                  />
                  <TextField
                    id={fieldIdentifier("facilityLicenceNo")}
                    label="Facility license number"
                    placeholder="PH-123456"
                    autoComplete="off"
                    maxLength={
                      ORGANIZATION_REGISTRATION_LIMITS.facilityLicenceNumber
                    }
                    required
                    value={facilityLicenceNo}
                    error={fieldErrors.facilityLicenceNo}
                    onChange={(event) => {
                      setFacilityLicenceNo(event.target.value);
                      clearFieldError("facilityLicenceNo");
                    }}
                  />
                </FormSection>

                <FormSection
                  title="Contact & Location"
                  description="Provide your organisations official contact information and primary address."
                >
                  <TextField
                    id={fieldIdentifier("email")}
                    type="email"
                    label="Email"
                    placeholder="email@sampleprivatehospital.com"
                    autoComplete="off"
                    maxLength={ORGANIZATION_REGISTRATION_LIMITS.emailAddress}
                    required
                    value={email}
                    error={fieldErrors.email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      clearFieldError("email");
                    }}
                  />
                  <TextField
                    id={fieldIdentifier("phone")}
                    type="tel"
                    label="Phone number"
                    placeholder="08012345678"
                    autoComplete="off"
                    required
                    value={phone}
                    error={fieldErrors.phone}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      clearFieldError("phone");
                    }}
                  />
                  <TextField
                    id={fieldIdentifier("addressLine")}
                    label="Facility address"
                    placeholder="No. 1 Sample Address Sample Way"
                    className="sm:col-span-2"
                    autoComplete="off"
                    maxLength={ORGANIZATION_REGISTRATION_LIMITS.addressLine}
                    required
                    value={addressLine}
                    error={fieldErrors.addressLine}
                    onChange={(event) => {
                      setAddressLine(event.target.value);
                      clearFieldError("addressLine");
                    }}
                  />
                  <TextField
                    id={fieldIdentifier("city")}
                    label="City"
                    placeholder="Lagos"
                    autoComplete="off"
                    maxLength={ORGANIZATION_REGISTRATION_LIMITS.city}
                    value={city}
                    error={fieldErrors.city}
                    onChange={(event) => {
                      setCity(event.target.value);
                      clearFieldError("city");
                    }}
                  />
                  <SelectField
                    id={fieldIdentifier("stateCode")}
                    label="State"
                    placeholder={
                      statesQuery.isPending
                        ? "Loading states…"
                        : "Choose the state"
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
                          : "Choose the LGA"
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
                    label="First name"
                    placeholder="John"
                    autoComplete="off"
                    maxLength={ORGANIZATION_REGISTRATION_LIMITS.ownerNamePart}
                    required
                    value={ownerFirstName}
                    error={fieldErrors.ownerFirstName}
                    onChange={(event) => {
                      setOwnerFirstName(event.target.value);
                      clearFieldError("ownerFirstName");
                    }}
                  />
                  <TextField
                    id={fieldIdentifier("ownerLastName")}
                    label="Last name"
                    placeholder="Doe"
                    autoComplete="off"
                    maxLength={ORGANIZATION_REGISTRATION_LIMITS.ownerNamePart}
                    required
                    value={ownerLastName}
                    error={fieldErrors.ownerLastName}
                    onChange={(event) => {
                      setOwnerLastName(event.target.value);
                      clearFieldError("ownerLastName");
                    }}
                  />
                  <TextField
                    id={fieldIdentifier("ownerEmail")}
                    type="email"
                    label="Email"
                    placeholder="plus@sampleprivatehospital.com"
                    autoComplete="off"
                    maxLength={ORGANIZATION_REGISTRATION_LIMITS.emailAddress}
                    required
                    value={ownerEmail}
                    error={fieldErrors.ownerEmail}
                    onChange={(event) => {
                      setOwnerEmail(event.target.value);
                      clearFieldError("ownerEmail");
                    }}
                  />
                  <TextField
                    id={fieldIdentifier("ownerPhone")}
                    type="tel"
                    label="Phone number"
                    placeholder="08112345678"
                    autoComplete="off"
                    value={ownerPhone}
                    error={fieldErrors.ownerPhone}
                    onChange={(event) => {
                      setOwnerPhone(event.target.value);
                      clearFieldError("ownerPhone");
                    }}
                  />
                </FormSection>
              </ContentPanel>
            )}

            {currentStep === "branches" && (
              <BranchesPanel
                branches={branches}
                statesQuery={statesQuery}
                onBranchesChange={setBranches}
                organizationTypeOptions={REGISTRATION_ORGANIZATION_TYPE_OPTIONS}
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
                    placeholder="Choose the billing cycle"
                  />
                  <TextField
                    id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-discount`}
                    label="Discount (%)"
                    type="number"
                    min="0"
                    max="100"
                    value={discountPercent}
                    onChange={(event) => setDiscountPercent(event.target.value)}
                    placeholder="Number"
                  />
                  <DatePickerField
                    id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-subscription-start-date`}
                    label="Subscription Start Date"
                    value={subscriptionStartDate}
                    latestDate={subscriptionEndDate || undefined}
                    onValueChange={setSubscriptionStartDate}
                  />
                  <DatePickerField
                    id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-subscription-end-date`}
                    label="Subscription End Date"
                    value={subscriptionEndDate}
                    earliestDate={subscriptionStartDate || undefined}
                    onValueChange={setSubscriptionEndDate}
                  />
                </FormSection>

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
                              ? current.filter((code) => code !== product.code)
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
                              const targetElement = event.target as HTMLElement;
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
                                "cursor-pointer rounded-lg border bg-card p-4 transition-colors hover:border-ring",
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

                {products.length > 0 && (
                  <div className="flex items-center justify-between gap-4 rounded-lg bg-gold-subtle/30 px-6 py-5 sm:col-span-2">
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
                      {(products.length * PRODUCT_MONTHLY_PRICE).toLocaleString(
                        "en-NG"
                      )}{" "}
                      / month
                    </p>
                  </div>
                )}
              </ContentPanel>
            )}

            {currentStep === "checks" && (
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
                    className="grid grid-cols-2 gap-3 sm:col-span-2"
                  >
                    {REGISTRATION_CHECKLIST_ITEMS.map((item) => (
                      <CheckboxField
                        key={item.name}
                        id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-checklist-${item.name}`}
                        label={item.label}
                        required
                        checked={checklist[item.name]}
                        className={cn(
                          "cursor-pointer rounded-lg border bg-card p-4 transition-colors hover:border-ring",
                          "[&>div:first-child]:flex-row-reverse [&>div:first-child]:items-center [&>div:first-child>label]:flex-1",
                          checklist[item.name]
                            ? "border-2 border-primary"
                            : "border-border"
                        )}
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
                    label="How you checked"
                    description="Kept in the organisation's history for other staff."
                    className="sm:col-span-2"
                    maxLength={
                      ORGANIZATION_REGISTRATION_LIMITS.noteMaximumLength
                    }
                    value={note}
                    error={fieldErrors.note}
                    onChange={(event) => {
                      setNote(event.target.value);
                      clearFieldError("note");
                    }}
                  />
                </FormSection>

                <BeforeYouRegisterNotice />
              </ContentPanel>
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
      </OnboardingLayout>

      <FeedbackDialog
        open={createdOrganization !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) startAnotherRegistration();
        }}
        tone="success"
        title="The owner's invitation is on its way"
        description={
          createdOrganization ? (
            <>
              We emailed {createdOrganization.ownerInvitation.firstName}{" "}
              {createdOrganization.ownerInvitation.lastName}
              {createdOrganization.ownerInvitation.email
                ? ` at ${createdOrganization.ownerInvitation.email}`
                : ""}
              . The link works for 7 days. They set a password, accept the
              policies, then sign in to finish setting up the organisation. You
              can resend the invitation from the organisation&rsquo;s page.
            </>
          ) : null
        }
        primaryAction={{
          label: "View organisation",
          onSelect: () => {
            if (!createdOrganization) return;
            clearRegistrationDraft();
            setCreatedOrganization(null);
            formRouter.push(
              `${APPLICATION_ROUTES.organizations}?organization=${createdOrganization.id}`
            );
          },
        }}
      />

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
            : "Choose the LGA"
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
                  placeholder="Choose the type of facility"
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
                  statesQuery.isPending ? "Loading states…" : "Choose the state"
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
