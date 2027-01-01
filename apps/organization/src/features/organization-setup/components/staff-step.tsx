"use client";

import { AddIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { FormSection } from "@okrenahealth/ui/components/form-section";
import { SelectField } from "@okrenahealth/ui/components/select-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import { STAFF_TITLE_OPTIONS } from "~/features/organization-setup/config/organization-setup-options";
import {
  staffStepSchema,
  type StaffMemberValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";
import { useOrganizationSetupDraft } from "~/features/organization-setup/hooks/use-organization-setup-draft";
import { useStepValidation } from "~/features/organization-setup/hooks/use-step-validation";
import {
  createEmptyStaffMember,
  fieldIdentifier,
} from "~/features/organization-setup/utilities/organization-setup-draft";
import { usePlatformSession } from "~/infrastructure/auth/platform-session-provider";
import { useTeamRolesQuery } from "~/features/team-management/hooks/use-team-roles";
import { SetupEntryCard } from "~/features/organization-setup/components/setup-entry-card";
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

export function StaffStep() {
  const { draft, updateSection, completeStep } = useOrganizationSetupDraft();
  const staff = draft.staff;
  const { fieldErrors, validate, clearError } =
    useStepValidation(staffStepSchema);
  const { platformSession } = usePlatformSession();
  const scope = {
    organizationId: platformSession?.activeContext.organizationId ?? "",
    userId: platformSession?.user.id ?? "",
  };
  const rolesQuery = useTeamRolesQuery(scope, scope.organizationId !== "");

  const departmentOptions = draft.departments
    .filter((department) => department.selected)
    .map((department) => ({
      value: department.identifier,
      label: department.name,
    }));
  // Roles belong to the platform, not to this draft: the same list the
  // roles step shows, so a member is given a role that actually exists.
  const roleOptions = (rolesQuery.data ?? []).map((role) => ({
    value: role.id,
    label: role.name,
  }));
  const branchOptions = draft.branches.map((branch, index) => ({
    value: branch.identifier,
    label: branch.name.trim() || `Branch ${index + 1}`,
  }));

  function updateMember(index: number, changes: Partial<StaffMemberValues>) {
    updateSection("staff", (current) =>
      current.map((member, memberIndex) =>
        memberIndex === index ? { ...member, ...changes } : member
      )
    );
    for (const name of Object.keys(changes)) {
      clearError(`staff.${index}.${name}`);
    }
  }

  return (
    <SetupStepForm
      label="Staff accounts"
      onContinue={() => {
        if (!validate({ staff })) return false;
        completeStep("staff");
        return true;
      }}
    >
      {staff.length === 0 && (
        <p className="text-muted-foreground">
          No staff yet. You can add your team now or later.
        </p>
      )}
      {staff.map((member, index) => {
        const path = (name: keyof StaffMemberValues) =>
          `staff.${index}.${name}`;
        const fullName = [member.firstName, member.lastName]
          .map((part) => part.trim())
          .filter(Boolean)
          .join(" ");
        const heading = fullName || `Staff member ${index + 1}`;

        function choice(
          name:
            | "title"
            | "departmentIdentifier"
            | "roleIdentifier"
            | "branchIdentifier",
          label: string,
          options: readonly { value: string; label: string }[]
        ) {
          return (
            <SelectField
              id={fieldIdentifier(path(name))}
              label={label}
              placeholder={`Select ${label.toLowerCase()}`}
              required
              options={options}
              value={member[name]}
              error={fieldErrors[path(name)]}
              onValueChange={(value) => updateMember(index, { [name]: value })}
            />
          );
        }

        function text(
          name: "firstName" | "lastName" | "email",
          label: string,
          type = "text"
        ) {
          return (
            <TextField
              id={fieldIdentifier(path(name))}
              label={label}
              type={type}
              required
              value={member[name]}
              error={fieldErrors[path(name)]}
              onChange={(changeEvent) =>
                updateMember(index, { [name]: changeEvent.target.value })
              }
            />
          );
        }

        return (
          <SetupEntryCard
            key={member.identifier}
            heading={heading}
            removeLabel={`Remove ${heading}`}
            onRemove={() =>
              updateSection("staff", (current) =>
                current.filter(
                  (candidate) => candidate.identifier !== member.identifier
                )
              )
            }
          >
            <div className="flex flex-col gap-6">
              <FormSection title="Personal details">
                {choice("title", "Title", STAFF_TITLE_OPTIONS)}
                {text("firstName", "First name")}
                {text("lastName", "Last name")}
                {text("email", "Work email address", "email")}
              </FormSection>
              <FormSection title="Role and access">
                {choice(
                  "departmentIdentifier",
                  "Department",
                  departmentOptions
                )}
                {choice("roleIdentifier", "Role", roleOptions)}
                {choice("branchIdentifier", "Branch", branchOptions)}
              </FormSection>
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
            updateSection("staff", (current) => [
              ...current,
              createEmptyStaffMember(),
            ])
          }
        >
          Add staff member
        </ActionButton>
      </div>
    </SetupStepForm>
  );
}
