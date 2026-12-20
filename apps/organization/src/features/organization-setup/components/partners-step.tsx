"use client";

import { useState } from "react";
import { AddIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { CheckboxGroupField } from "@okrenahealth/ui/components/checkbox-group-field";
import { FormSection } from "@okrenahealth/ui/components/form-section";
import { RecordTabs } from "@okrenahealth/ui/components/record-tabs";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { TextAreaField } from "@okrenahealth/ui/components/text-area-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import {
  HMO_PAYMENT_ARRANGEMENT_OPTIONS,
  PARTNERSHIP_ARRANGEMENT_OPTIONS,
  PARTNER_TYPE_OPTIONS,
} from "~/features/organization-setup/config/organization-setup-options";
import {
  partnersStepSchema,
  type InsurerValues,
  type PartnerValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import {
  createEmptyInsurer,
  createEmptyPartner,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";
import { SetupEntryCard } from "~/features/organization-setup/components/setup-entry-card";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

type PartnersTab = "insurers" | "partners";

export function PartnersStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const { insurers, partners } = draft;
  const [tab, setTab] = useState<PartnersTab>("insurers");
  const { fieldErrors, validate, clearError } =
    useStepValidation(partnersStepSchema);
  const branchOptions = draft.branches.map((branch, index) => ({
    value: branch.identifier,
    label: branch.name.trim() || `Branch ${index + 1}`,
  }));

  function updateInsurer(index: number, changes: Partial<InsurerValues>) {
    updateSection("insurers", (current) =>
      current.map((insurer, insurerIndex) =>
        insurerIndex === index ? { ...insurer, ...changes } : insurer
      )
    );
    for (const name of Object.keys(changes)) {
      clearError(`insurers.${index}.${name}`);
    }
  }

  function updatePartner(index: number, changes: Partial<PartnerValues>) {
    updateSection("partners", (current) =>
      current.map((partner, partnerIndex) =>
        partnerIndex === index ? { ...partner, ...changes } : partner
      )
    );
    for (const name of Object.keys(changes)) {
      clearError(`partners.${index}.${name}`);
    }
  }

  function contactFields(
    prefix: string,
    values: { contactName: string; email: string; phone: string },
    onChange: (changes: Partial<typeof values>) => void
  ) {
    return (
      <FormSection title="Contact details">
        <div className="sm:col-span-2">
          <TextField
            id={fieldIdentifier(`${prefix}.contactName`)}
            label="Contact person"
            value={values.contactName}
            error={fieldErrors[`${prefix}.contactName`]}
            onChange={(changeEvent) =>
              onChange({ contactName: changeEvent.target.value })
            }
          />
        </div>
        <TextField
          id={fieldIdentifier(`${prefix}.email`)}
          label="Email address"
          type="email"
          value={values.email}
          error={fieldErrors[`${prefix}.email`]}
          onChange={(changeEvent) =>
            onChange({ email: changeEvent.target.value })
          }
        />
        <TextField
          id={fieldIdentifier(`${prefix}.phone`)}
          label="Phone number"
          type="tel"
          placeholder="08012345678"
          value={values.phone}
          error={fieldErrors[`${prefix}.phone`]}
          onChange={(changeEvent) =>
            onChange({ phone: changeEvent.target.value })
          }
        />
      </FormSection>
    );
  }

  const insurersContent = (
    <div className="flex flex-col gap-6 pt-4">
      {insurers.map((insurer, index) => {
        const prefix = `insurers.${index}`;
        const heading = insurer.name.trim() || `HMO ${index + 1}`;
        return (
          <SetupEntryCard
            key={insurer.identifier}
            heading={heading}
            removeLabel={`Remove ${heading}`}
            onRemove={() =>
              updateSection("insurers", (current) =>
                current.filter(
                  (candidate) => candidate.identifier !== insurer.identifier
                )
              )
            }
          >
            <div className="flex flex-col gap-6">
              <FormSection title="HMO details">
                <TextField
                  id={fieldIdentifier(`${prefix}.name`)}
                  label="HMO or insurance provider name"
                  required
                  value={insurer.name}
                  error={fieldErrors[`${prefix}.name`]}
                  onChange={(changeEvent) =>
                    updateInsurer(index, { name: changeEvent.target.value })
                  }
                />
                <SelectField
                  id={fieldIdentifier(`${prefix}.paymentArrangement`)}
                  label="Payment arrangement"
                  placeholder="Select an arrangement"
                  required
                  options={HMO_PAYMENT_ARRANGEMENT_OPTIONS}
                  value={insurer.paymentArrangement}
                  error={fieldErrors[`${prefix}.paymentArrangement`]}
                  onValueChange={(value) =>
                    updateInsurer(index, { paymentArrangement: value })
                  }
                />
                <CheckboxGroupField
                  id={fieldIdentifier(`${prefix}.branchIdentifiers`)}
                  className="sm:col-span-2"
                  legend="Branches"
                  description="Choose every branch that accepts this HMO."
                  required
                  options={branchOptions}
                  value={insurer.branchIdentifiers}
                  error={fieldErrors[`${prefix}.branchIdentifiers`]}
                  emptyMessage="Add a branch in step 2 first."
                  onValueChange={(value) =>
                    updateInsurer(index, { branchIdentifiers: value })
                  }
                />
              </FormSection>
              {contactFields(prefix, insurer, (changes) =>
                updateInsurer(index, changes)
              )}
            </div>
          </SetupEntryCard>
        );
      })}
      <div>
        <ActionButton
          type="button"
          variant="outline"
          className="rounded-full"
          leadingIcon={<AddIcon />}
          onClick={() =>
            updateSection("insurers", (current) => [
              ...current,
              createEmptyInsurer(),
            ])
          }
        >
          Add HMO
        </ActionButton>
      </div>
    </div>
  );

  const partnersContent = (
    <div className="flex flex-col gap-6 pt-4">
      {partners.map((partner, index) => {
        const prefix = `partners.${index}`;
        const heading = partner.name.trim() || `Partner ${index + 1}`;
        return (
          <SetupEntryCard
            key={partner.identifier}
            heading={heading}
            removeLabel={`Remove ${heading}`}
            onRemove={() =>
              updateSection("partners", (current) =>
                current.filter(
                  (candidate) => candidate.identifier !== partner.identifier
                )
              )
            }
          >
            <div className="flex flex-col gap-6">
              <FormSection title="Partner details">
                <div className="sm:col-span-2">
                  <TextField
                    id={fieldIdentifier(`${prefix}.name`)}
                    label="Partner organisation name"
                    required
                    value={partner.name}
                    error={fieldErrors[`${prefix}.name`]}
                    onChange={(changeEvent) =>
                      updatePartner(index, { name: changeEvent.target.value })
                    }
                  />
                </div>
                <SelectField
                  id={fieldIdentifier(`${prefix}.partnerType`)}
                  label="Partner type"
                  placeholder="Select a type"
                  required
                  options={PARTNER_TYPE_OPTIONS}
                  value={partner.partnerType}
                  error={fieldErrors[`${prefix}.partnerType`]}
                  onValueChange={(value) =>
                    updatePartner(index, { partnerType: value })
                  }
                />
                <SelectField
                  id={fieldIdentifier(`${prefix}.arrangement`)}
                  label="Partnership arrangement"
                  placeholder="Select an arrangement"
                  required
                  options={PARTNERSHIP_ARRANGEMENT_OPTIONS}
                  value={partner.arrangement}
                  error={fieldErrors[`${prefix}.arrangement`]}
                  onValueChange={(value) =>
                    updatePartner(index, { arrangement: value })
                  }
                />
                <div className="sm:col-span-2">
                  <TextAreaField
                    id={fieldIdentifier(`${prefix}.servicesProvided`)}
                    label="Services they provide"
                    required
                    rows={3}
                    value={partner.servicesProvided}
                    error={fieldErrors[`${prefix}.servicesProvided`]}
                    onChange={(changeEvent) =>
                      updatePartner(index, {
                        servicesProvided: changeEvent.target.value,
                      })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <TextField
                    id={fieldIdentifier(`${prefix}.address`)}
                    label="Address"
                    required
                    value={partner.address}
                    error={fieldErrors[`${prefix}.address`]}
                    onChange={(changeEvent) =>
                      updatePartner(index, {
                        address: changeEvent.target.value,
                      })
                    }
                  />
                </div>
                <CheckboxGroupField
                  id={fieldIdentifier(`${prefix}.branchIdentifiers`)}
                  className="sm:col-span-2"
                  legend="Branches"
                  description="Choose every branch that works with this partner."
                  required
                  options={branchOptions}
                  value={partner.branchIdentifiers}
                  error={fieldErrors[`${prefix}.branchIdentifiers`]}
                  emptyMessage="Add a branch in step 2 first."
                  onValueChange={(value) =>
                    updatePartner(index, { branchIdentifiers: value })
                  }
                />
              </FormSection>
              {contactFields(prefix, partner, (changes) =>
                updatePartner(index, changes)
              )}
            </div>
          </SetupEntryCard>
        );
      })}
      <div>
        <ActionButton
          type="button"
          variant="outline"
          className="rounded-full"
          leadingIcon={<AddIcon />}
          onClick={() =>
            updateSection("partners", (current) => [
              ...current,
              createEmptyPartner(),
            ])
          }
        >
          Add partner
        </ActionButton>
      </div>
    </div>
  );

  return (
    <SetupStepForm
      label="HMOs and partners"
      onContinue={() => {
        const isValid = validate({ insurers, partners });
        if (!isValid) {
          // Show the tab holding the first problem before focus moves there.
          const firstProblem = partnersStepSchema.safeParse({
            insurers,
            partners,
          });
          const firstPath = firstProblem.success
            ? undefined
            : firstProblem.error.issues[0]?.path[0];
          if (firstPath === "insurers" || firstPath === "partners") {
            setTab(firstPath);
          }
          return false;
        }
        completeStep("partners");
        return true;
      }}
    >
      <RecordTabs
        accessibleLabel="HMOs and partners"
        value={tab}
        onValueChange={(value) => {
          if (value === "insurers" || value === "partners") setTab(value);
        }}
        tabs={[
          {
            value: "insurers",
            label: "HMOs",
            count: insurers.length,
            content: insurersContent,
          },
          {
            value: "partners",
            label: "Partners",
            count: partners.length,
            content: partnersContent,
          },
        ]}
      />
    </SetupStepForm>
  );
}
