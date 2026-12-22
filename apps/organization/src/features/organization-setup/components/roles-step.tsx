"use client";

import { useState } from "react";
import { AddIcon } from "@okrenahealth/icons";
import { AccessLevelMatrix } from "@okrenahealth/ui/components/access-level-matrix";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import {
  ACCESS_LEVELS,
  PERMISSION_GROUPS,
  isAccessLevelValue,
} from "~/features/organization-setup/config/organization-setup-options";
import { rolesStepSchema } from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import { AddRoleDialog } from "~/features/organization-setup/components/add-role-dialog";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

export function RolesStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const roles = draft.roles;
  const [isAddingRole, setIsAddingRole] = useState(false);
  const { fieldErrors, validate } = useStepValidation(rolesStepSchema);

  const columns = roles.map((role) => ({
    key: role.identifier,
    label: role.name,
  }));
  const values = Object.fromEntries(
    roles.map((role) => [role.identifier, role.access])
  );

  return (
    <>
      <SetupStepForm
        label="Roles and permissions"
        stepError={fieldErrors.roles}
        onContinue={() => {
          if (!validate({ roles })) return false;
          completeStep("roles");
          return true;
        }}
      >
        <AccessLevelMatrix
          accessibleLabel="What each role can do"
          rowHeading="Permission"
          levels={ACCESS_LEVELS}
          columns={columns}
          groups={PERMISSION_GROUPS}
          values={values}
          onLevelChange={(roleIdentifier, permission, level) => {
            if (!isAccessLevelValue(level)) return;
            updateSection("roles", (current) =>
              current.map((role) =>
                role.identifier === roleIdentifier
                  ? {
                      ...role,
                      access: {
                        ...role.access,
                        [permission]: level,
                      },
                    }
                  : role
              )
            );
          }}
        />
        <div>
          <ActionButton
            type="button"
            variant="outline"
            className="rounded-full"
            leadingIcon={<AddIcon />}
            onClick={() => setIsAddingRole(true)}
          >
            Add custom role
          </ActionButton>
        </div>
      </SetupStepForm>
      <AddRoleDialog open={isAddingRole} onOpenChange={setIsAddingRole} />
    </>
  );
}
