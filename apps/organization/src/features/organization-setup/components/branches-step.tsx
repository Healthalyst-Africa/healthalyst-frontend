"use client";

import { AddIcon, OrganizationIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { CheckboxField } from "@okrenahealth/ui/components/checkbox-field";
import { FormSection } from "@okrenahealth/ui/components/form-section";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import { WeekdayPicker } from "@okrenahealth/ui/components/weekday-picker";
import {
  nigerianStateOptions,
  organizationTypeOptions,
} from "~/shared/organization/config/organization-reference";
import { LocalGovernmentAreaLoadNotice } from "~/shared/organization/components/local-government-area-load-notice";
import { useLocalGovernmentAreaChoice } from "~/shared/organization/hooks/use-local-government-area-choice";
import { WEEKDAY_OPTIONS } from "~/features/organization-setup/config/organization-setup-options";
import {
  branchesStepSchema,
  type BranchValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import {
  createEmptyBranch,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";
import { SetupEntryCard } from "~/features/organization-setup/components/setup-entry-card";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

type BranchTextField = {
  [Name in keyof BranchValues]: BranchValues[Name] extends string
    ? Name
    : never;
}[keyof BranchValues];

function stateName(stateCode: string): string {
  return (
    nigerianStateOptions.find((option) => option.value === stateCode)?.label ??
    ""
  );
}

function branchSubtitle(branch: BranchValues): string | undefined {
  const city = branch.city.trim();
  const state = stateName(branch.stateCode);
  if (!city && !state) return undefined;
  if (!city) return state;
  if (!state) return city;
  return `${city}-${state}`;
}

/** The local government area dropdown for a single branch entry. */
function BranchLgaField({
  branch,
  index,
  fieldErrors,
  updateBranch,
}: {
  branch: BranchValues;
  index: number;
  fieldErrors: Record<string, string | undefined>;
  updateBranch: (index: number, changes: Partial<BranchValues>) => void;
}) {
  const path = (name: string) => `branches.${index}.${name}`;
  const lgaChoice = useLocalGovernmentAreaChoice({
    stateCode: branch.stateCode,
  });

  return (
    <>
      <SelectField
        id={fieldIdentifier(path("city"))}
        label="LGA"
        placeholder={lgaChoice.placeholder}
        required
        options={lgaChoice.options}
        disabled={lgaChoice.unavailable}
        value={branch.city}
        error={fieldErrors[path("city")]}
        onValueChange={(value) => updateBranch(index, { city: value })}
      />
      <LocalGovernmentAreaLoadNotice choice={lgaChoice} />
    </>
  );
}

export function BranchesStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const branches = draft.branches;
  const { fieldErrors, validate, clearError } =
    useStepValidation(branchesStepSchema);

  function updateBranch(index: number, changes: Partial<BranchValues>) {
    updateSection("branches", (current) =>
      current.map((branch, branchIndex) =>
        branchIndex === index ? { ...branch, ...changes } : branch
      )
    );
    for (const name of Object.keys(changes)) {
      clearError(`branches.${index}.${name}`);
    }
    clearError("branches");
  }

  function removeBranch(identifier: string) {
    updateSection("branches", (current) => {
      const remaining = current.filter(
        (branch) => branch.identifier !== identifier
      );
      // Keep one main branch when the main one is removed.
      if (remaining.length > 0 && !remaining.some((branch) => branch.isMain)) {
        remaining[0] = { ...remaining[0], isMain: true };
      }
      return remaining;
    });
  }

  function makeMain(identifier: string) {
    updateSection("branches", (current) =>
      current.map((branch) => ({
        ...branch,
        isMain: branch.identifier === identifier,
      }))
    );
  }

  return (
    <SetupStepForm
      label="Branches"
      stepError={fieldErrors.branches}
      onContinue={() => {
        if (!validate({ branches })) return false;
        completeStep("branches");
        return true;
      }}
    >
      <NoticeBanner tone="information" title="What is a branch?">
        A branch is a site where patients are registered and seen. Each visit
        belongs to the branch where it took place, while a patient keeps one
        record and one registration number across the whole organisation.
      </NoticeBanner>
      {branches.map((branch, index) => {
        const path = (name: string) => `branches.${index}.${name}`;
        const heading = branch.name.trim() || `Branch ${index + 1}`;
        const subtitle = branchSubtitle(branch);

        function textField(
          name: BranchTextField,
          label: string,
          options: { type?: string; placeholder?: string; wide?: boolean } = {}
        ) {
          return (
            <div className={options.wide ? "sm:col-span-2" : undefined}>
              <TextField
                id={fieldIdentifier(path(name))}
                label={label}
                type={options.type ?? "text"}
                required
                placeholder={options.placeholder}
                value={branch[name]}
                error={fieldErrors[path(name)]}
                onChange={(changeEvent) =>
                  updateBranch(index, { [name]: changeEvent.target.value })
                }
              />
            </div>
          );
        }

        return (
          <SetupEntryCard
            key={branch.identifier}
            icon={
              <OrganizationIcon
                aria-hidden="true"
                className="size-5 shrink-0"
              />
            }
            heading={heading}
            isMain={branch.isMain}
            subtitle={subtitle}
            removeLabel={`Remove ${heading}`}
            onRemove={
              branches.length > 1
                ? () => removeBranch(branch.identifier)
                : undefined
            }
          >
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              {textField("name", "Facility name", {
                placeholder: "For example St. Samples Hospital, Ikeja",
                wide: true,
              })}
              <SelectField
                id={fieldIdentifier(path("facilityType"))}
                label="Facility type"
                placeholder="Select the type of facility"
                required
                options={organizationTypeOptions}
                value={branch.facilityType}
                error={fieldErrors[path("facilityType")]}
                onValueChange={(value) =>
                  updateBranch(index, { facilityType: value })
                }
              />
              {textField("licenceNumber", "Facility licence number")}
            </div>

            {branches.length > 1 && (
              <CheckboxField
                id={fieldIdentifier(path("isMain"))}
                label="Set as main branch"
                checked={branch.isMain}
                onCheckedChange={(checked) => {
                  if (checked) makeMain(branch.identifier);
                }}
              />
            )}

            <FormSection
              title="Contact & Location"
              description="Review the branch's physical address and contact information."
            >
              {textField("address", "Facility address", { wide: true })}
              <SelectField
                id={fieldIdentifier(path("stateCode"))}
                label="State"
                placeholder="Select a state"
                required
                options={nigerianStateOptions}
                value={branch.stateCode}
                error={fieldErrors[path("stateCode")]}
                onValueChange={(value) =>
                  updateBranch(index, { stateCode: value, city: "" })
                }
              />
              <BranchLgaField
                branch={branch}
                index={index}
                fieldErrors={fieldErrors}
                updateBranch={updateBranch}
              />
              {textField("email", "Email", { type: "email" })}
              {textField("phone", "Phone number", {
                type: "tel",
                placeholder: "08012345678",
              })}
            </FormSection>

            <FormSection
              title="Operating schedule"
              description="Specify the days and hours this branch operates."
            >
              <WeekdayPicker
                id={fieldIdentifier(path("operatingDays"))}
                className="sm:col-span-2"
                legend="Operating days"
                required
                days={WEEKDAY_OPTIONS}
                value={branch.operatingDays}
                error={fieldErrors[path("operatingDays")]}
                onValueChange={(days) =>
                  updateBranch(index, { operatingDays: days })
                }
              />
              {textField("openingTime", "Opening time", { type: "time" })}
              {textField("closingTime", "Closing time", { type: "time" })}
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
            updateSection("branches", (current) => [
              ...current,
              createEmptyBranch(current.length === 0),
            ])
          }
        >
          Add branch
        </ActionButton>
      </div>
    </SetupStepForm>
  );
}
