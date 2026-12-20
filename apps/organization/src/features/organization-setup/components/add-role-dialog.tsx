"use client";

import { useState, type FormEvent } from "react";
import { AccessLevelMatrix } from "@okrenahealth/ui/components/access-level-matrix";
import { FormDialog } from "@okrenahealth/ui/components/form-dialog";
import { TextAreaField } from "@okrenahealth/ui/components/text-area-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import {
  ACCESS_LEVELS,
  PERMISSION_GROUPS,
  createNoAccess,
  isAccessLevelValue,
} from "~/features/organization-setup/config/organization-setup-options";
import { newRoleSchema } from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import {
  createCustomRole,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";

const NEW_ROLE_COLUMN = "new-role";

export function AddRoleDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { updateSection } = useOrganizationSetupDraft();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [access, setAccess] = useState(createNoAccess);
  const { fieldErrors, validate, clearError } =
    useStepValidation(newRoleSchema);

  function close(nextOpen: boolean) {
    if (!nextOpen) {
      setName("");
      setDescription("");
      setAccess(createNoAccess());
    }
    onOpenChange(nextOpen);
  }

  function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (!validate({ name, description })) return;
    const role = createCustomRole(name.trim(), description.trim());
    updateSection("roles", (current) => [...current, { ...role, access }]);
    close(false);
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={close}
      size="wide"
      title="Add custom role"
      description="Name the role and choose what it can see and do."
      submitLabel="Add role"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-4">
        <TextField
          id={fieldIdentifier("name")}
          label="Role name"
          required
          value={name}
          error={fieldErrors.name}
          onChange={(changeEvent) => {
            setName(changeEvent.target.value);
            clearError("name");
          }}
        />
        <TextAreaField
          id={fieldIdentifier("description")}
          label="Description"
          required
          rows={2}
          value={description}
          error={fieldErrors.description}
          onChange={(changeEvent) => {
            setDescription(changeEvent.target.value);
            clearError("description");
          }}
        />
        <AccessLevelMatrix
          accessibleLabel="What this role can do"
          rowHeading="Permission"
          levels={ACCESS_LEVELS}
          columns={[{ key: NEW_ROLE_COLUMN, label: name.trim() || "New role" }]}
          groups={PERMISSION_GROUPS}
          values={{ [NEW_ROLE_COLUMN]: access }}
          onLevelChange={(columnKey, permission, level) => {
            if (!isAccessLevelValue(level)) return;
            setAccess((current) => ({ ...current, [permission]: level }));
          }}
        />
      </div>
    </FormDialog>
  );
}
