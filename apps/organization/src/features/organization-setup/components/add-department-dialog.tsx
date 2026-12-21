"use client";

import { useState, type FormEvent } from "react";
import { CheckboxGroupField } from "@okrenahealth/ui/components/checkbox-group-field";
import { FormDialog } from "@okrenahealth/ui/components/form-dialog";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { TextAreaField } from "@okrenahealth/ui/components/text-area-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import { SERVICE_DELIVERY_OPTIONS } from "~/features/organization-setup/config/organization-setup-options";
import { newDepartmentSchema } from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import {
  createIdentifier,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";

const EMPTY_DEPARTMENT = {
  name: "",
  description: "",
  delivery: "",
  branchIdentifiers: [] as string[],
};

export function AddDepartmentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { draft, updateSection } = useOrganizationSetupDraft();
  const [values, setValues] = useState(EMPTY_DEPARTMENT);
  const { fieldErrors, validate, clearError } =
    useStepValidation(newDepartmentSchema);
  const branchOptions = draft.branches.map((branch, index) => ({
    value: branch.identifier,
    label: branch.name.trim() || `Branch ${index + 1}`,
  }));

  function setValue<Name extends keyof typeof EMPTY_DEPARTMENT>(
    name: Name,
    value: (typeof EMPTY_DEPARTMENT)[Name]
  ) {
    setValues((current) => ({ ...current, [name]: value }));
    clearError(name);
  }

  function close(nextOpen: boolean) {
    if (!nextOpen) setValues(EMPTY_DEPARTMENT);
    onOpenChange(nextOpen);
  }

  function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (!validate(values)) return;
    updateSection("departments", (current) => [
      ...current,
      {
        identifier: createIdentifier(),
        name: values.name.trim(),
        description: values.description.trim(),
        isStandard: false,
        selected: true,
        delivery: values.delivery,
        branchIdentifiers: values.branchIdentifiers,
      },
    ]);
    close(false);
  }

  return (
    <FormDialog
      size="minimal"
      open={open}
      onOpenChange={close}
      title="Add Department"
      description="Provide the unit details and specify how its services are delivered."
      submitLabel="Add Department"
      hideDismiss
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-4">
        <TextField
          id={fieldIdentifier("name")}
          label="Department name"
          placeholder="Enter department name"
          required
          value={values.name}
          error={fieldErrors.name}
          onChange={(changeEvent) => setValue("name", changeEvent.target.value)}
        />
        <TextAreaField
          id={fieldIdentifier("description")}
          label="Description"
          placeholder="Enter description"
          required
          rows={3}
          value={values.description}
          error={fieldErrors.description}
          onChange={(changeEvent) =>
            setValue("description", changeEvent.target.value)
          }
        />
        <SelectField
          id={fieldIdentifier("delivery")}
          label="Service Type"
          placeholder="Select one"
          required
          options={SERVICE_DELIVERY_OPTIONS}
          value={values.delivery}
          error={fieldErrors.delivery}
          onValueChange={(value) => setValue("delivery", value)}
        />
        <CheckboxGroupField
          id={fieldIdentifier("branchIdentifiers")}
          legend="Applicable Branches"
          description="Select applicable."
          variant="card"
          options={branchOptions}
          value={values.branchIdentifiers}
          error={fieldErrors.branchIdentifiers}
          emptyMessage="Add a branch in step 2 first."
          onValueChange={(value) => setValue("branchIdentifiers", value)}
        />
      </div>
    </FormDialog>
  );
}
