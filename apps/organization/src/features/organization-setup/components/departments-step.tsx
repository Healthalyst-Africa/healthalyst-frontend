"use client";

import { useState } from "react";
import { AddIcon, DeleteIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { CheckboxField } from "@okrenahealth/ui/components/checkbox-field";
import { ContentPanel } from "@okrenahealth/ui/components/content-panel";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { SERVICE_DELIVERY_OPTIONS } from "~/features/organization-setup/config/organization-setup-options";
import {
  departmentsStepSchema,
  type DepartmentValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import { fieldIdentifier } from "~/features/organization-setup/utilities/organization-setup-draft";
import { AddDepartmentDialog } from "~/features/organization-setup/components/add-department-dialog";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

export function DepartmentsStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const departments = draft.departments;
  const [isAddingDepartment, setIsAddingDepartment] = useState(false);
  const { fieldErrors, validate, clearError } = useStepValidation(
    departmentsStepSchema
  );

  function updateDepartment(index: number, changes: Partial<DepartmentValues>) {
    updateSection("departments", (current) =>
      current.map((department, departmentIndex) =>
        departmentIndex === index ? { ...department, ...changes } : department
      )
    );
    clearError(`departments.${index}.delivery`);
    clearError("departments");
  }

  return (
    <>
      <SetupStepForm
        label="Departments and capabilities"
        stepError={fieldErrors.departments}
        onContinue={() => {
          if (!validate({ departments })) return false;
          completeStep("departments");
          return true;
        }}
      >
        <ContentPanel
          elevation="flat"
          spacing="comfortable"
          className="border-0 bg-surface-form shadow-none"
          contentClassName="gap-9"
        >
          <ul className="flex flex-col divide-y" aria-label="Departments">
            {departments.map((department, index) => {
              const deliveryPath = `departments.${index}.delivery`;
              return (
                <li
                  key={department.identifier}
                  className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_16rem_auto] md:items-center"
                >
                  <CheckboxField
                    id={fieldIdentifier(`departments.${index}.selected`)}
                    label={department.name}
                    description={department.description}
                    checked={department.selected}
                    onCheckedChange={(checked) =>
                      updateDepartment(index, {
                        selected: checked,
                        delivery: checked ? department.delivery : "",
                      })
                    }
                  />
                  <SelectField
                    id={fieldIdentifier(deliveryPath)}
                    label={`How ${department.name} is provided`}
                    hideLabel
                    placeholder="How it is provided"
                    required={department.selected}
                    disabled={!department.selected}
                    options={SERVICE_DELIVERY_OPTIONS}
                    value={department.delivery}
                    error={fieldErrors[deliveryPath]}
                    onValueChange={(value) =>
                      updateDepartment(index, { delivery: value })
                    }
                  />
                  <div className="flex size-10 justify-end">
                    {!department.isStandard && (
                      <ActionButton
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${department.name}`}
                        className="text-destructive hover:text-destructive"
                        onClick={() =>
                          updateSection("departments", (current) =>
                            current.filter(
                              (candidate) =>
                                candidate.identifier !== department.identifier
                            )
                          )
                        }
                      >
                        <DeleteIcon aria-hidden="true" />
                      </ActionButton>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </ContentPanel>
        <div>
          <ActionButton
            type="button"
            variant="outline"
            className="rounded-full"
            leadingIcon={<AddIcon />}
            onClick={() => setIsAddingDepartment(true)}
          >
            Add department
          </ActionButton>
        </div>
      </SetupStepForm>
      {/* Outside the step's form so the pop-up's own form stands alone. */}
      <AddDepartmentDialog
        open={isAddingDepartment}
        onOpenChange={setIsAddingDepartment}
      />
    </>
  );
}
