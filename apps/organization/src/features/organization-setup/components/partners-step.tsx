"use client";

import { useState } from "react";
import { AddIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { CheckboxGroupField } from "@okrenahealth/ui/components/checkbox-group-field";
import {
  FormEntryCard,
  FormEntryList,
} from "@okrenahealth/ui/components/form-entry-list";
import {
  FormFieldCell,
  FormFieldRow,
} from "@okrenahealth/ui/components/form-field-row";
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

  /**
   * The branches that work with one provider or partner, drawn as a row of
   * boxes the width of the fields above them.
   */
  function branchesField(
    prefix: string,
    description: string,
    value: readonly string[],
    onChange: (branchIdentifiers: string[]) => void
  ) {
    return (
      <CheckboxGroupField
        id={fieldIdentifier(`${prefix}.branchIdentifiers`)}
        legend="Applicable Branches"
        description={description}
        required
        variant="card"
        options={branchOptions}
        value={value}
        error={fieldErrors[`${prefix}.branchIdentifiers`]}
        emptyMessage="Add a branch in step 2 first."
        onValueChange={onChange}
      />
    );
  }

  /** Who to speak to at the organisation, on every kind of record here. */
  function contactFields(
    prefix: string,
    description: string,
    values: { contactName: string; email: string; phone: string },
    onChange: (changes: Partial<typeof values>) => void
  ) {
    return (
      <FormSection title="Contact Details" description={description}>
        <div className="sm:col-span-2">
          <TextField
            id={fieldIdentifier(`${prefix}.contactName`)}
            label="Contact Person"
            placeholder="Full name"
            value={values.contactName}
            error={fieldErrors[`${prefix}.contactName`]}
            onChange={(changeEvent) =>
              onChange({ contactName: changeEvent.target.value })
            }
          />
        </div>
        <TextField
          id={fieldIdentifier(`${prefix}.email`)}
          label="Email"
          type="email"
          placeholder="Enter email"
          value={values.email}
          error={fieldErrors[`${prefix}.email`]}
          onChange={(changeEvent) =>
            onChange({ email: changeEvent.target.value })
          }
        />
        <TextField
          id={fieldIdentifier(`${prefix}.phone`)}
          label="Phone Number"
          type="tel"
          placeholder="Enter phone number"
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
    <div className="flex flex-col gap-4">
      {insurers.map((insurer, index) => {
        const prefix = `insurers.${index}`;
        const name = insurer.name.trim() || `HMO ${index + 1}`;
        return (
          <FormEntryCard
            key={insurer.identifier}
            removeLabel={`Remove ${name}`}
            removePlacement="top"
            onRemove={() =>
              updateSection("insurers", (current) =>
                current.filter(
                  (candidate) => candidate.identifier !== insurer.identifier
                )
              )
            }
          >
            <FormFieldRow>
              <FormFieldCell>
                <TextField
                  id={fieldIdentifier(`${prefix}.name`)}
                  label="HMO / Insurance Provider Name"
                  required
                  placeholder="Enter HMO name"
                  value={insurer.name}
                  error={fieldErrors[`${prefix}.name`]}
                  onChange={(changeEvent) =>
                    updateInsurer(index, { name: changeEvent.target.value })
                  }
                />
              </FormFieldCell>
              <FormFieldCell>
                <SelectField
                  id={fieldIdentifier(`${prefix}.paymentArrangement`)}
                  label="Payment Arrangement"
                  placeholder="Select payment arrangement"
                  required
                  options={HMO_PAYMENT_ARRANGEMENT_OPTIONS}
                  value={insurer.paymentArrangement}
                  error={fieldErrors[`${prefix}.paymentArrangement`]}
                  onValueChange={(value) =>
                    updateInsurer(index, { paymentArrangement: value })
                  }
                />
              </FormFieldCell>
            </FormFieldRow>
            {branchesField(
              prefix,
              "Select the branches that work with this provider.",
              insurer.branchIdentifiers,
              (branchIdentifiers) => updateInsurer(index, { branchIdentifiers })
            )}
            {contactFields(
              prefix,
              "Who to contact at this provider.",
              insurer,
              (changes) => updateInsurer(index, changes)
            )}
          </FormEntryCard>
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
    <div className="flex flex-col gap-4">
      {partners.map((partner, index) => {
        const prefix = `partners.${index}`;
        const name = partner.name.trim() || `Partner ${index + 1}`;
        return (
          <FormEntryCard
            key={partner.identifier}
            removeLabel={`Remove ${name}`}
            removePlacement="top"
            onRemove={() =>
              updateSection("partners", (current) =>
                current.filter(
                  (candidate) => candidate.identifier !== partner.identifier
                )
              )
            }
          >
            <FormSection title="Partner Details">
              <div className="sm:col-span-2">
                <TextField
                  id={fieldIdentifier(`${prefix}.name`)}
                  label="Partner Organisation Name"
                  required
                  placeholder="Enter partner name"
                  value={partner.name}
                  error={fieldErrors[`${prefix}.name`]}
                  onChange={(changeEvent) =>
                    updatePartner(index, { name: changeEvent.target.value })
                  }
                />
              </div>
              <SelectField
                id={fieldIdentifier(`${prefix}.partnerType`)}
                label="Partner Type"
                placeholder="Select partner type"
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
                label="Partnership Arrangement"
                placeholder="Select arrangement"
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
                  label="Services Provided"
                  required
                  rows={3}
                  placeholder="CT scan, MRI, Physiotherapy etc."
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
                  label="Partner Address"
                  required
                  placeholder="Enter address"
                  value={partner.address}
                  error={fieldErrors[`${prefix}.address`]}
                  onChange={(changeEvent) =>
                    updatePartner(index, {
                      address: changeEvent.target.value,
                    })
                  }
                />
              </div>
            </FormSection>
            {branchesField(
              prefix,
              "Select the branches that work with this partner.",
              partner.branchIdentifiers,
              (branchIdentifiers) => updatePartner(index, { branchIdentifiers })
            )}
            {contactFields(
              prefix,
              "Who to contact at this partner.",
              partner,
              (changes) => updatePartner(index, changes)
            )}
          </FormEntryCard>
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
      <FormEntryList>
        <RecordTabs
          accessibleLabel="HMOs and partners"
          className="gap-4"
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
      </FormEntryList>
    </SetupStepForm>
  );
}
