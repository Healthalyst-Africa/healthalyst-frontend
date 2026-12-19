"use client";

import { useRef, useState, type FormEvent } from "react";
import { PlatformApiError } from "@okrenahealth/platform-api/api-error";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { CheckboxField } from "@okrenahealth/ui/components/checkbox-field";
import { DetailSheet } from "@okrenahealth/ui/components/detail-sheet";
import { FormMessage } from "@okrenahealth/ui/components/form-message";
import { FormSection } from "@okrenahealth/ui/components/form-section";
import { HintText } from "@okrenahealth/ui/components/hint-text";
import {
  NoticeBanner,
  StateNotice,
} from "@okrenahealth/ui/components/notice-banner";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { StepUpDialog } from "@okrenahealth/ui/components/step-up-dialog";
import { TextAreaField } from "@okrenahealth/ui/components/text-area-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import { REVIEW_PRODUCTS } from "~/features/organization-oversight/config/review-configuration";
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
type ProductCode = (typeof REVIEW_PRODUCTS)[number]["code"];

const EMPTY_CHECKLIST: Record<ChecklistName, boolean> = {
  cacVerified: false,
  facilityLicenceVerified: false,
  addressPlausible: false,
  duplicateChecked: false,
};

const FORM_IDENTIFIER = `${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-form`;

function fieldIdentifier(fieldName: RegistrationFieldName): string {
  if (fieldName === "products") {
    return `${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-product-${REVIEW_PRODUCTS[0].code}`;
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
 * Okrena Health staff register an organisation they have checked. It is
 * active at once, and its owner is emailed an invitation to set a password,
 * accept the policies and finish setting it up.
 */
export function RegisterOrganizationSheet({
  open,
  onOpenChange,
  staffIdentity,
  onViewOrganization,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staffIdentity: StaffIdentity;
  onViewOrganization: (organizationId: string) => void;
}) {
  const formReference = useRef<HTMLFormElement>(null);
  const createMutation = useCreateOrganizationMutation(staffIdentity);
  const stepUpProtection = useStepUpProtection();
  const statesQuery = useReferenceStatesQuery(open);
  const [organizationType, setOrganizationType] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [localGovernmentArea, setLocalGovernmentArea] = useState("");
  const [products, setProducts] = useState<ProductCode[]>([]);
  const [checklist, setChecklist] = useState(EMPTY_CHECKLIST);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RegistrationFieldName, string>>
  >({});
  const [createdOrganization, setCreatedOrganization] =
    useState<CreatedOrganization | null>(null);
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

  function resetForm() {
    formReference.current?.reset();
    setOrganizationType("");
    setStateCode("");
    setLocalGovernmentArea("");
    setProducts([]);
    setChecklist(EMPTY_CHECKLIST);
    setFieldErrors({});
    setCreatedOrganization(null);
    createMutation.reset();
  }

  function changeOpen(isOpen: boolean) {
    if (!isOpen && isBusy) return;
    if (!isOpen) resetForm();
    onOpenChange(isOpen);
  }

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

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const formData = new FormData(formEvent.currentTarget);
    const result = organizationRegistrationFormSchema.safeParse({
      legalName: readText(formData, "legalName"),
      tradingName: readText(formData, "tradingName"),
      type: organizationType,
      cacNumber: readText(formData, "cacNumber"),
      facilityLicenceNo: readText(formData, "facilityLicenceNo"),
      email: readText(formData, "email"),
      phone: readText(formData, "phone"),
      addressLine: readText(formData, "addressLine"),
      city: readText(formData, "city"),
      stateCode,
      lga: localGovernmentArea,
      products,
      ownerFirstName: readText(formData, "ownerFirstName"),
      ownerLastName: readText(formData, "ownerLastName"),
      ownerEmail: readText(formData, "ownerEmail"),
      ownerPhone: readText(formData, "ownerPhone"),
      checklist,
      note: readText(formData, "note"),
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
    setFieldErrors({});
    const details = result.data;
    await stepUpProtection.runProtected({
      description: `register ${details.legalName}`,
      run: async () => {
        try {
          setCreatedOrganization(await createMutation.mutateAsync(details));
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

  const ownerInvitation = createdOrganization?.ownerInvitation;

  return (
    <>
      <DetailSheet
        open={open}
        onOpenChange={changeOpen}
        title={
          createdOrganization
            ? "Organisation registered"
            : "Register an organisation"
        }
        description={
          createdOrganization
            ? undefined
            : "For a facility Okrena Health has spoken to and checked. It is active at once, and its owner finishes setting it up."
        }
        footer={
          createdOrganization ? (
            <>
              <ActionButton type="button" variant="outline" onClick={resetForm}>
                Register another organisation
              </ActionButton>
              <ActionButton
                type="button"
                onClick={() => {
                  const organizationId = createdOrganization.id;
                  changeOpen(false);
                  onViewOrganization(organizationId);
                }}
              >
                View organisation
              </ActionButton>
            </>
          ) : (
            <>
              <ActionButton
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => changeOpen(false)}
              >
                Cancel
              </ActionButton>
              <ActionButton
                type="submit"
                form={FORM_IDENTIFIER}
                isLoading={createMutation.isPending}
                loadingText="Registering organisation"
              >
                Register and send invitation
              </ActionButton>
            </>
          )
        }
      >
        {createdOrganization && ownerInvitation ? (
          <StateNotice
            tone="success"
            title="The owner's invitation is on its way"
          >
            <p>
              We emailed {ownerInvitation.firstName} {ownerInvitation.lastName}
              {ownerInvitation.email ? ` at ${ownerInvitation.email}` : ""}. The
              link works for 7 days. They set a password, accept the policies,
              then sign in to finish setting up the organisation.
            </p>
            <p className="mt-2">
              You can resend the invitation or send it to someone else from the
              organisation&rsquo;s page.
            </p>
          </StateNotice>
        ) : (
          <form
            id={FORM_IDENTIFIER}
            ref={formReference}
            className="flex flex-col gap-8"
            noValidate
            onSubmit={(formEvent) => void handleSubmit(formEvent)}
          >
            {formError && <FormMessage tone="error">{formError}</FormMessage>}

            <FormSection
              title="Organisation"
              description="As shown on its registration and licence documents. The owner cannot change these later."
            >
              <TextField
                id={fieldIdentifier("legalName")}
                name="legalName"
                label="Registered organisation name"
                className="sm:col-span-2"
                autoComplete="off"
                maxLength={ORGANIZATION_REGISTRATION_LIMITS.organizationName}
                required
                error={fieldErrors.legalName}
                onChange={() => clearFieldError("legalName")}
              />
              <TextField
                id={fieldIdentifier("tradingName")}
                name="tradingName"
                label="Trading name"
                description="If it is different from the registered name."
                autoComplete="off"
                maxLength={ORGANIZATION_REGISTRATION_LIMITS.organizationName}
                error={fieldErrors.tradingName}
                onChange={() => clearFieldError("tradingName")}
              />
              <SelectField
                id={fieldIdentifier("type")}
                label="Type of facility"
                placeholder="Choose a type"
                options={REGISTRATION_ORGANIZATION_TYPE_OPTIONS}
                value={organizationType}
                required
                error={fieldErrors.type}
                onValueChange={(value) => {
                  setOrganizationType(value);
                  clearFieldError("type");
                }}
              />
              <TextField
                id={fieldIdentifier("cacNumber")}
                name="cacNumber"
                label="CAC number"
                description="For example RC1234567. Leave it empty if the facility has none."
                autoComplete="off"
                error={fieldErrors.cacNumber}
                onChange={() => clearFieldError("cacNumber")}
              />
              <TextField
                id={fieldIdentifier("facilityLicenceNo")}
                name="facilityLicenceNo"
                label="Facility licence number"
                autoComplete="off"
                maxLength={
                  ORGANIZATION_REGISTRATION_LIMITS.facilityLicenceNumber
                }
                error={fieldErrors.facilityLicenceNo}
                onChange={() => clearFieldError("facilityLicenceNo")}
              />
            </FormSection>

            <FormSection
              title="Contact and address"
              description="The organisation's own email address, which the owner cannot change later."
            >
              <TextField
                id={fieldIdentifier("email")}
                name="email"
                type="email"
                label="Organisation email address"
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
                label="Organisation phone number"
                autoComplete="off"
                required
                error={fieldErrors.phone}
                onChange={() => clearFieldError("phone")}
              />
              <TextField
                id={fieldIdentifier("addressLine")}
                name="addressLine"
                label="Street address"
                className="sm:col-span-2"
                autoComplete="off"
                maxLength={ORGANIZATION_REGISTRATION_LIMITS.addressLine}
                required
                error={fieldErrors.addressLine}
                onChange={() => clearFieldError("addressLine")}
              />
              <TextField
                id={fieldIdentifier("city")}
                name="city"
                label="Town or city"
                autoComplete="off"
                maxLength={ORGANIZATION_REGISTRATION_LIMITS.city}
                required
                error={fieldErrors.city}
                onChange={() => clearFieldError("city")}
              />
              <SelectField
                id={fieldIdentifier("stateCode")}
                label="State"
                placeholder={
                  statesQuery.isPending ? "Loading states…" : "Choose a state"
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
                  (statesQuery.isError ? statesQuery.error.message : undefined)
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
                label="Local government area"
                placeholder={
                  stateCode === ""
                    ? "Choose a state first"
                    : localGovernmentAreasQuery.isPending
                      ? "Loading local government areas…"
                      : "Choose a local government area"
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
              title="Products"
              description="Switched on as soon as the organisation is registered. Choose up to three."
            >
              <div
                role="group"
                aria-label="Products"
                className="flex flex-col gap-3 sm:col-span-2"
              >
                {REVIEW_PRODUCTS.map((product) => (
                  <CheckboxField
                    key={product.code}
                    id={`${REGISTRATION_FIELD_IDENTIFIER_PREFIX}-product-${product.code}`}
                    label={product.label}
                    description={product.description}
                    checked={products.includes(product.code)}
                    onCheckedChange={(checked) => {
                      setProducts((current) =>
                        checked
                          ? [...current, product.code]
                          : current.filter((code) => code !== product.code)
                      );
                      clearFieldError("products");
                    }}
                  />
                ))}
                {fieldErrors.products && (
                  <FormMessage tone="error">{fieldErrors.products}</FormMessage>
                )}
              </div>
            </FormSection>

            <FormSection
              title="Owner"
              description="The person who will run the organisation on Okrena Health. We email them an invitation to set their own password and accept the policies."
            >
              <TextField
                id={fieldIdentifier("ownerFirstName")}
                name="ownerFirstName"
                label="First name"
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
                label="Work email address"
                description="The invitation goes here, and it becomes their sign-in."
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
                label="Mobile number"
                autoComplete="off"
                error={fieldErrors.ownerPhone}
                onChange={() => clearFieldError("ownerPhone")}
              />
            </FormSection>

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
                maxLength={ORGANIZATION_REGISTRATION_LIMITS.noteMaximumLength}
                error={fieldErrors.note}
                onChange={() => clearFieldError("note")}
              />
            </FormSection>

            <NoticeBanner tone="information" title="Before you register">
              <HintText>
                The organisation is active as soon as you register it, with one
                &ldquo;Head office&rdquo; branch at this address. A step asks
                for an authenticator code.
              </HintText>
            </NoticeBanner>
          </form>
        )}
      </DetailSheet>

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
