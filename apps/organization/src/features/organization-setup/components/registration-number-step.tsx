"use client";

import {
  FormEntryCard,
  FormEntryList,
} from "@okrenahealth/ui/components/form-entry-list";
import {
  FormFieldCell,
  FormFieldRow,
} from "@okrenahealth/ui/components/form-field-row";
import { TextField } from "@okrenahealth/ui/components/text-field";
import {
  registrationNumberStepSchema,
  type RegistrationNumberValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import { fieldIdentifier } from "~/features/organization-setup/utilities/organization-setup-draft";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

type RegistrationNumberField = {
  name: keyof RegistrationNumberValues;
  label: string;
  placeholder: string;
  required: boolean;
  inputMode?: "numeric";
};

/** The design's first row: the letters that start every number. */
const PREFIX_FIELDS: RegistrationNumberField[] = [
  {
    name: "organizationPrefix",
    label: "Organisation Prefix",
    placeholder: "eg. SH",
    required: true,
  },
  {
    name: "branchPrefix",
    label: "Branch Prefix",
    placeholder: "eg. LG",
    required: false,
  },
];

/** The design's second row: how the number itself is built. */
const NUMBER_FIELDS: RegistrationNumberField[] = [
  {
    name: "numberLength",
    label: "Number Length",
    placeholder: "Enter number",
    required: true,
    inputMode: "numeric",
  },
  {
    name: "separator",
    label: "Separator",
    placeholder: "eg. /",
    required: false,
  },
  {
    name: "nextNumber",
    label: "Next Number",
    placeholder: "eg. 123",
    required: false,
    inputMode: "numeric",
  },
];

export function RegistrationNumberStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const values = draft.registrationNumber;
  const { fieldErrors, validate, clearError } = useStepValidation(
    registrationNumberStepSchema
  );

  function field(definition: RegistrationNumberField) {
    return (
      <TextField
        id={fieldIdentifier(definition.name)}
        label={definition.label}
        required={definition.required}
        placeholder={definition.placeholder}
        inputMode={definition.inputMode}
        value={values[definition.name]}
        error={fieldErrors[definition.name]}
        onChange={(changeEvent) => {
          updateSection("registrationNumber", (current) => ({
            ...current,
            [definition.name]: changeEvent.target.value,
          }));
          clearError(definition.name);
        }}
      />
    );
  }

  return (
    <SetupStepForm
      label="Registration number format"
      onContinue={() => {
        if (!validate(values)) return false;
        completeStep("registration-number");
        return true;
      }}
    >
      <FormEntryList>
        <FormEntryCard>
          <FormFieldRow>
            {PREFIX_FIELDS.map((definition) => (
              <FormFieldCell key={definition.name}>
                {field(definition)}
              </FormFieldCell>
            ))}
          </FormFieldRow>
          <FormFieldRow>
            {NUMBER_FIELDS.map((definition) => (
              <FormFieldCell key={definition.name}>
                {field(definition)}
              </FormFieldCell>
            ))}
          </FormFieldRow>
        </FormEntryCard>
      </FormEntryList>
    </SetupStepForm>
  );
}
