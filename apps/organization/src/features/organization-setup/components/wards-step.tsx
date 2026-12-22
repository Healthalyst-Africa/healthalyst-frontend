"use client";

import { AddIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { ChoiceCardGroup } from "@okrenahealth/ui/components/choice-card-group";
import { FormSection } from "@okrenahealth/ui/components/form-section";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import {
  WARD_LAYOUT_OPTIONS,
  WARD_TYPE_OPTIONS,
} from "~/features/organization-setup/config/organization-setup-options";
import {
  wardsStepSchema,
  type WardValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import {
  createEmptyWard,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";
import { SetupEntryCard } from "~/features/organization-setup/components/setup-entry-card";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

export function WardsStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const wards = draft.wards;
  const { fieldErrors, validate, clearError } =
    useStepValidation(wardsStepSchema);

  function updateWard(index: number, changes: Partial<WardValues>) {
    updateSection("wards", (current) =>
      current.map((ward, wardIndex) =>
        wardIndex === index ? { ...ward, ...changes } : ward
      )
    );
    for (const name of Object.keys(changes)) {
      clearError(`wards.${index}.${name}`);
    }
  }

  return (
    <SetupStepForm
      label="Wards"
      onContinue={() => {
        if (!validate({ wards })) return false;
        completeStep("wards");
        return true;
      }}
    >
      {wards.length === 0 && (
        <p className="text-muted-foreground">
          No wards yet. Add one if your facility admits patients, or continue
          without wards.
        </p>
      )}
      {wards.map((ward, index) => {
        const path = (name: keyof WardValues) => `wards.${index}.${name}`;
        const heading = ward.name.trim() || `Ward ${index + 1}`;
        return (
          <SetupEntryCard
            key={ward.identifier}
            heading={heading}
            removeLabel={`Remove ${heading}`}
            onRemove={() =>
              updateSection("wards", (current) =>
                current.filter(
                  (candidate) => candidate.identifier !== ward.identifier
                )
              )
            }
          >
            <FormSection title="Ward details">
              <div className="sm:col-span-2">
                <TextField
                  id={fieldIdentifier(path("name"))}
                  label="Ward name"
                  required
                  placeholder="For example Ward A"
                  value={ward.name}
                  error={fieldErrors[path("name")]}
                  onChange={(changeEvent) =>
                    updateWard(index, { name: changeEvent.target.value })
                  }
                />
              </div>
              <SelectField
                id={fieldIdentifier(path("wardType"))}
                label="Ward type"
                placeholder="Select the ward type"
                required
                options={WARD_TYPE_OPTIONS}
                value={ward.wardType}
                error={fieldErrors[path("wardType")]}
                onValueChange={(value) =>
                  updateWard(index, { wardType: value })
                }
              />
              <TextField
                id={fieldIdentifier(path("bedCount"))}
                label="Number of beds"
                required
                inputMode="numeric"
                value={ward.bedCount}
                error={fieldErrors[path("bedCount")]}
                onChange={(changeEvent) =>
                  updateWard(index, { bedCount: changeEvent.target.value })
                }
              />
              <div className="sm:col-span-2">
                <ChoiceCardGroup
                  id={fieldIdentifier(path("layout"))}
                  legend="Ward layout"
                  description="How are beds arranged in this ward?"
                  required
                  layout="columns"
                  options={WARD_LAYOUT_OPTIONS}
                  value={ward.layout}
                  error={fieldErrors[path("layout")]}
                  onValueChange={(value) =>
                    updateWard(index, { layout: value })
                  }
                />
              </div>
            </FormSection>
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
            updateSection("wards", (current) => [...current, createEmptyWard()])
          }
        >
          Add ward
        </ActionButton>
      </div>
    </SetupStepForm>
  );
}
