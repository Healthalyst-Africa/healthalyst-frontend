"use client";

import { useState, type FormEvent } from "react";
import { AccessLevelMatrix } from "@okrenahealth/ui/components/access-level-matrix";
import { FormDialog } from "@okrenahealth/ui/components/form-dialog";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { TextField } from "@okrenahealth/ui/components/text-field";
import { ACCESS_LEVELS } from "~/features/organization-setup/config/organization-setup-options";
import { toPermissionGroups } from "~/features/organization-setup/utilities/permission-matrix";
import { newRoleSchema } from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import { fieldIdentifier } from "~/features/organization-setup/utilities/organization-setup-draft";
import { useTeamRoleCreateMutation } from "~/features/team-management/hooks/use-team-roles";
import type { TeamScope } from "~/features/team-management/hooks/use-team-members";
import type { TeamPermission } from "~/features/team-management/types/team-management";

const NEW_ROLE_COLUMN = "new-role";

export function AddRoleDialog({
  open,
  onOpenChange,
  scope,
  permissions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scope: TeamScope;
  permissions: readonly TeamPermission[];
}) {
  const [name, setName] = useState("");
  const [held, setHeld] = useState<readonly string[]>([]);
  const { fieldErrors, validate, clearError } =
    useStepValidation(newRoleSchema);
  const {
    mutate: createRole,
    isPending,
    error,
  } = useTeamRoleCreateMutation(scope);

  function close(nextOpen: boolean) {
    if (!nextOpen) {
      setName("");
      setHeld([]);
    }
    onOpenChange(nextOpen);
  }

  function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (!validate({ name })) return;
    createRole(
      { name: name.trim(), permissions: [...held] },
      { onSuccess: () => close(false) }
    );
  }

  const values = {
    [NEW_ROLE_COLUMN]: Object.fromEntries(
      held.map((code) => [code, "ALLOW" as const])
    ),
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={close}
      size="wide"
      title="Add custom role"
      description="Name the role and choose what it can see and do."
      submitLabel={isPending ? "Adding the role" : "Add role"}
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-4">
        {error && (
          <NoticeBanner tone="error" title="That role was not created">
            {error.message}
          </NoticeBanner>
        )}
        {/*
          The platform refuses a role holding a permission its creator does
          not hold, so a refusal here is reported rather than guessed at.
        */}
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
        <AccessLevelMatrix
          accessibleLabel="What this role can do"
          rowHeading="Permission"
          levels={ACCESS_LEVELS}
          columns={[{ key: NEW_ROLE_COLUMN, label: name.trim() || "New role" }]}
          groups={toPermissionGroups(permissions)}
          values={values}
          disabled={isPending}
          onLevelChange={(_columnKey, permissionCode, level) => {
            setHeld((current) =>
              level === "ALLOW"
                ? [...current, permissionCode]
                : current.filter((code) => code !== permissionCode)
            );
          }}
        />
      </div>
    </FormDialog>
  );
}
