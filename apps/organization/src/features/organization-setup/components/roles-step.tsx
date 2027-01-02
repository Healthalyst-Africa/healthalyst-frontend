"use client";

import { useState } from "react";
import { AddIcon } from "@okrenahealth/icons";
import { AccessLevelMatrix } from "@okrenahealth/ui/components/access-level-matrix";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { LoadingPlaceholder } from "@okrenahealth/ui/components/loading-placeholder";
import {
  NoticeBanner,
  StateNotice,
} from "@okrenahealth/ui/components/notice-banner";
import { ACCESS_LEVELS } from "~/features/organization-setup/config/organization-setup-options";
import {
  toPermissionGroups,
  toPermissionValues,
  toRoleColumns,
} from "~/features/organization-setup/utilities/permission-matrix";
import { usePlatformSession } from "~/infrastructure/auth/platform-session-provider";
import {
  useTeamPermissionsQuery,
  useTeamRoleUpdateMutation,
  useTeamRolesQuery,
} from "~/features/team-management/hooks/use-team-roles";
import { AddRoleDialog } from "~/features/organization-setup/components/add-role-dialog";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";

export function RolesStep() {
  const { completeStep } = useOrganizationSetupDraft();
  const [isAddingRole, setIsAddingRole] = useState(false);

  const { platformSession } = usePlatformSession();
  const scope = {
    organizationId: platformSession?.activeContext.organizationId ?? "",
    userId: platformSession?.user.id ?? "",
  };
  const isSignedIn = scope.organizationId !== "";

  const rolesQuery = useTeamRolesQuery(scope, isSignedIn);
  const permissionsQuery = useTeamPermissionsQuery(scope, isSignedIn);
  const { mutate: saveRole, error: saveError } =
    useTeamRoleUpdateMutation(scope);

  const roles = rolesQuery.data ?? [];
  const permissions = permissionsQuery.data ?? [];

  return (
    <>
      <SetupStepForm
        label="Roles and permissions"
        onContinue={() => {
          completeStep("roles");
          return true;
        }}
      >
        {rolesQuery.isPending || permissionsQuery.isPending ? (
          <LoadingPlaceholder
            label="Loading your roles and permissions"
            rows={[
              { shape: "heading", width: "medium" },
              { shape: "card" },
              { shape: "card" },
            ]}
            framed
          />
        ) : rolesQuery.isError || permissionsQuery.isError ? (
          <StateNotice
            tone="error"
            title="We could not load your roles"
            action={
              <ActionButton
                type="button"
                variant="outline"
                onClick={() => {
                  void rolesQuery.refetch();
                  void permissionsQuery.refetch();
                }}
              >
                Try again
              </ActionButton>
            }
          >
            Your roles are kept by Okrena Health, so this step needs a
            connection. Check yours and try again.
          </StateNotice>
        ) : (
          <>
            {/*
              The platform seeds every organisation with the same preset
              roles and keeps them as templates, refusing any change to
              them. They are shown here so an owner can see what each one
              may do, and a custom role is how anything else is expressed.
            */}
            <NoticeBanner
              tone="information"
              title="Preset roles cannot be changed"
            >
              Okrena Health keeps the preset roles the same for every
              organisation. Add a custom role for anything they do not cover.
            </NoticeBanner>
            {saveError && (
              <NoticeBanner tone="error" title="That change was not saved">
                {saveError.message}
              </NoticeBanner>
            )}
            <AccessLevelMatrix
              accessibleLabel="What each role can do"
              rowHeading="Permission"
              levels={ACCESS_LEVELS}
              columns={toRoleColumns(roles)}
              groups={toPermissionGroups(permissions)}
              values={toPermissionValues(roles)}
              onLevelChange={(roleId, permissionCode, level) => {
                const role = roles.find((candidate) => candidate.id === roleId);
                if (!role || role.isPreset) return;
                const held = new Set(role.permissions);
                if (level === "ALLOW") held.add(permissionCode);
                else held.delete(permissionCode);
                saveRole({
                  roleId,
                  changes: { permissions: [...held] },
                });
              }}
            />
          </>
        )}
        <div>
          <ActionButton
            type="button"
            variant="outline"
            className="rounded-full"
            leadingIcon={<AddIcon />}
            disabled={!isSignedIn}
            onClick={() => setIsAddingRole(true)}
          >
            Add custom role
          </ActionButton>
        </div>
      </SetupStepForm>
      <AddRoleDialog
        open={isAddingRole}
        onOpenChange={setIsAddingRole}
        scope={scope}
        permissions={permissions}
      />
    </>
  );
}
