"use client";

import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { FormSection } from "@okrenahealth/ui/components/form-section";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import { WeekdayPicker } from "@okrenahealth/ui/components/weekday-picker";
import {
  nigerianStateOptions,
  organizationTypeOptions,
} from "~/shared/organization/config/organization-reference";
import { useLocalGovernmentAreaChoice } from "~/shared/organization/hooks/use-local-government-area-choice";
import { WEEKDAY_OPTIONS } from "~/features/organization-setup/config/organization-setup-options";
import {
  organisationStepSchema,
  type OrganisationStepValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import { fieldIdentifier } from "~/features/organization-setup/utilities/organization-setup-draft";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";
import { usePlatformSession } from "~/infrastructure/auth/platform-session-provider";
import {
  usePlatformOrganizationQuery,
  usePlatformOrganizationUpdateMutation,
} from "~/features/organization-management/hooks/use-platform-organization";
import { organisationProfileChanges } from "~/features/organization-setup/utilities/organisation-profile-changes";

type TextFieldName = {
  [
    Name in keyof OrganisationStepValues
  ]: OrganisationStepValues[Name] extends string ? Name : never;
}[keyof OrganisationStepValues];

export function OrganisationStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const values = draft.organisation;
  const { fieldErrors, validate, clearError } = useStepValidation(
    organisationStepSchema
  );
  const areaChoice = useLocalGovernmentAreaChoice({
    stateCode: values.stateCode,
  });

  // This step is the one place in the wizard whose answers the platform can
  // already hold, so continuing saves them rather than only marking the step
  // done. The rest of the wizard has nowhere to send its answers yet; see
  // `docs/backend-requests/organisation-setup-endpoints.md`.
  const { platformSession } = usePlatformSession();
  const userId = platformSession?.user.id ?? "";
  const organizationId = platformSession?.activeContext.organizationId ?? null;
  const organizationQuery = usePlatformOrganizationQuery({
    organizationId,
    userId,
  });
  const { mutateAsync: saveOrganisation } =
    usePlatformOrganizationUpdateMutation({
      organizationId: organizationId ?? "",
      userId,
    });

  async function keepOrganisation() {
    const profile = organizationQuery.data;
    // The sample walkthrough and any session without a loaded profile have
    // nothing to save against; the draft still carries the answers.
    if (!organizationId || !profile) return;

    const changes = organisationProfileChanges(values, profile);

    if (Object.keys(changes).length === 0) return;
    await saveOrganisation({ entityTag: profile.entityTag, changes });
  }

  function setValue<Name extends keyof OrganisationStepValues>(
    name: Name,
    value: OrganisationStepValues[Name]
  ) {
    updateSection("organisation", (current) => ({ ...current, [name]: value }));
    clearError(name);
  }

  function textField(
    name: TextFieldName,
    label: string,
    options: { required?: boolean; type?: string; placeholder?: string } = {}
  ) {
    return (
      <TextField
        id={fieldIdentifier(name)}
        label={label}
        type={options.type ?? "text"}
        required={options.required ?? true}
        placeholder={options.placeholder}
        value={values[name]}
        error={fieldErrors[name]}
        onChange={(changeEvent) => setValue(name, changeEvent.target.value)}
      />
    );
  }

  return (
    <SetupStepForm
      label="Organisation details"
      onContinue={async () => {
        if (!validate(values)) return false;
        await keepOrganisation();
        completeStep("organisation");
        return true;
      }}
    >
      <ContentPanel
        elevation="flat"
        spacing="comfortable"
        className="border-0 bg-surface-form shadow-none"
        contentClassName="gap-9"
      >
        <FormSection
          title="Organisation details"
          description="Provide the basic information about your organisation and the type of healthcare services it offers."
        >
          <div className="sm:col-span-2">
            {textField("legalName", "Legal name", {
              placeholder: "As shown on your registration documents",
            })}
          </div>
          <SelectField
            id={fieldIdentifier("facilityType")}
            label="Facility type"
            placeholder="Select the type of facility"
            required
            options={organizationTypeOptions}
            value={values.facilityType}
            error={fieldErrors.facilityType}
            onValueChange={(value) => setValue("facilityType", value)}
          />
          {textField(
            "tradingName",
            "Trading name (if different from legal name)",
            {
              required: false,
            }
          )}
        </FormSection>
        <FormSection
          title="Registration and licensing"
          description="Provide your organisation's business registration and facility licensing details."
        >
          {textField("cacNumber", "CAC number", {
            placeholder: "For example RC1234567",
          })}
          {textField("facilityLicenceNumber", "Facility licence number", {
            placeholder: "For example PH-123456",
          })}
        </FormSection>
        <FormSection
          title="Contact and location"
          description="Provide your organisation's official contact information and primary address."
        >
          {textField("email", "Email", { type: "email" })}
          {textField("phone", "Phone number", {
            type: "tel",
            placeholder: "08012345678",
          })}
          <div className="sm:col-span-2">
            {textField("address", "Facility address")}
          </div>
          <SelectField
            id={fieldIdentifier("stateCode")}
            label="State"
            placeholder="Select a state"
            required
            options={nigerianStateOptions}
            value={values.stateCode}
            error={fieldErrors.stateCode}
            onValueChange={(value) => {
              setValue("stateCode", value);
              setValue("localGovernmentArea", "");
            }}
          />
          <SelectField
            id={fieldIdentifier("localGovernmentArea")}
            label="Local government area"
            placeholder={areaChoice.placeholder}
            required
            disabled={areaChoice.unavailable}
            options={areaChoice.options}
            value={values.localGovernmentArea}
            error={fieldErrors.localGovernmentArea ?? areaChoice.loadError}
            onValueChange={(value) => setValue("localGovernmentArea", value)}
          />
        </FormSection>
        <FormSection
          title="Organisation owner"
          description="Provide the details of the individual responsible for the organisation."
        >
          {textField("ownerFirstName", "First name")}
          {textField("ownerLastName", "Last name")}
          {textField("ownerEmail", "Email", { type: "email" })}
          {textField("ownerPhone", "Phone number", {
            type: "tel",
            required: false,
            placeholder: "08012345678",
          })}
        </FormSection>
        <FormSection title="Operating schedule">
          <WeekdayPicker
            id={fieldIdentifier("operatingDays")}
            className="sm:col-span-2"
            legend="Operating days"
            required
            days={WEEKDAY_OPTIONS}
            value={values.operatingDays}
            error={fieldErrors.operatingDays}
            onValueChange={(days) => setValue("operatingDays", days)}
          />
          {textField("openingTime", "Opening time", { type: "time" })}
          {textField("closingTime", "Closing time", { type: "time" })}
        </FormSection>
      </ContentPanel>
    </SetupStepForm>
  );
}
