"use client";

import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { FormSection } from "@okrenahealth/ui/components/form-section";
import { TextField } from "@okrenahealth/ui/components/text-field";
import {
  registrationNumberStepSchema,
  type RegistrationNumberValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import {
  describeRegistrationNumber,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

const FIELDS: {
  name: keyof RegistrationNumberValues;
  label: string;
  placeholder: string;
  required: boolean;
  description?: string;
  inputMode?: "numeric";
}[] = [
  {
    name: "organizationPrefix",
    label: "Organisation prefix",
    placeholder: "For example SH",
    required: true,
    description: "Letters that start every number.",
  },
  {
    name: "branchPrefix",
    label: "Branch prefix",
    placeholder: "For example LG",
    required: false,
    description: "Letters for the branch, if you want one.",
  },
  {
    name: "numberLength",
    label: "Number length",
    placeholder: "8",
    required: true,
    description: "How many digits the number has, from 3 to 12.",
    inputMode: "numeric",
  },
  {
    name: "separator",
    label: "Separator",
    placeholder: "/",
    required: false,
    description: "A slash, dash or full stop between the parts.",
  },
  {
    name: "nextNumber",
    label: "Next number",
    placeholder: "1",
    required: false,
    description:
      "Where numbering starts, if you are moving from another system.",
    inputMode: "numeric",
  },
];

export function RegistrationNumberStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const values = draft.registrationNumber;
  const { fieldErrors, validate, clearError } = useStepValidation(
    registrationNumberStepSchema
  );
  const example = describeRegistrationNumber(values);

  return (
    <SetupStepForm
      label="Registration number format"
      onContinue={() => {
        if (!validate(values)) return false;
        completeStep("registration-number");
        return true;
      }}
    >
      <ContentPanel
        elevation="flat"
        spacing="comfortable"
        className="border-0 bg-surface-form shadow-none"
        contentClassName="gap-9"
      >
        <FormSection title="Number format">
          {FIELDS.map((field) => (
            <TextField
              key={field.name}
              id={fieldIdentifier(field.name)}
              label={field.label}
              description={field.description}
              required={field.required}
              placeholder={field.placeholder}
              inputMode={field.inputMode}
              value={values[field.name]}
              error={fieldErrors[field.name]}
              onChange={(changeEvent) => {
                updateSection("registrationNumber", (current) => ({
                  ...current,
                  [field.name]: changeEvent.target.value,
                }));
                clearError(field.name);
              }}
            />
          ))}
        </FormSection>
        <div className="mt-6 rounded-lg border bg-muted/40 p-4">
          <p className="text-sm text-muted-foreground">Example number</p>
          <p
            className="mt-1 font-mono text-xl font-semibold"
            aria-live="polite"
          >
            {example}
          </p>
        </div>
      </ContentPanel>
    </SetupStepForm>
  );
}
