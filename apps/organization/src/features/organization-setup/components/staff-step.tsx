"use client";

import { AddIcon, ImportSheetIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import {
  FormEntryCard,
  FormEntryList,
} from "@okrenahealth/ui/components/form-entry-list";
import {
  FormFieldCell,
  FormFieldRow,
} from "@okrenahealth/ui/components/form-field-row";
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
import { SetupStepForm } from "~/features/organization-setup/components/setup-step-form";

/** The design holds the title to its own width while the rest share the row. */
const TITLE_FIELD_WIDTH = 114;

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
      <FormEntryList
        actions={
          <>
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
              Add staff
            </ActionButton>
            {/*
              The design's second action, disabled until the import behind it
              exists. Reading a sheet of people into this step, and showing
              what it found before any account is made, is still to be built,
              so this must not look ready to someone setting their
              organisation up.
            */}
            <ActionButton
              type="button"
              variant="outline"
              className="rounded-full"
              leadingIcon={<ImportSheetIcon />}
              disabled
            >
              Import from sheet
            </ActionButton>
          </>
        }
      >
        {staff.map((member, index) => {
          const path = (name: keyof StaffMemberValues) =>
            `staff.${index}.${name}`;
          const fullName = [member.firstName, member.lastName]
            .map((part) => part.trim())
            .filter(Boolean)
            .join(" ");
          const memberName = fullName || `staff member ${index + 1}`;

          function choice(
            name: "title" | "departmentIdentifier" | "roleIdentifier",
            label: string,
            placeholder: string,
            options: readonly { value: string; label: string }[]
          ) {
            return (
              <SelectField
                id={fieldIdentifier(path(name))}
                label={label}
                placeholder={placeholder}
                required
                options={options}
                value={member[name]}
                error={fieldErrors[path(name)]}
                onValueChange={(value) =>
                  updateMember(index, { [name]: value })
                }
              />
            );
          }

          function text(
            name: "firstName" | "lastName" | "email",
            label: string,
            placeholder: string,
            type = "text"
          ) {
            return (
              <TextField
                id={fieldIdentifier(path(name))}
                label={label}
                type={type}
                placeholder={placeholder}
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
            <FormEntryCard
              key={member.identifier}
              removeLabel={`Remove ${memberName}`}
              onRemove={() =>
                updateSection("staff", (current) =>
                  current.filter(
                    (candidate) => candidate.identifier !== member.identifier
                  )
                )
              }
            >
              <FormFieldRow>
                <FormFieldCell width={TITLE_FIELD_WIDTH}>
                  {choice(
                    "title",
                    "Title",
                    "Select title",
                    STAFF_TITLE_OPTIONS
                  )}
                </FormFieldCell>
                <FormFieldCell>
                  {text("firstName", "First Name", "Enter staff first name")}
                </FormFieldCell>
                <FormFieldCell>
                  {text("lastName", "Last Name", "Enter staff last name")}
                </FormFieldCell>
              </FormFieldRow>
              <FormFieldRow>
                <FormFieldCell>
                  {choice(
                    "departmentIdentifier",
                    "Department",
                    "Select department",
                    departmentOptions
                  )}
                </FormFieldCell>
                <FormFieldCell>
                  {choice("roleIdentifier", "Role", "Select role", roleOptions)}
                </FormFieldCell>
                <FormFieldCell>
                  {text(
                    "email",
                    "Work Email",
                    "eg. email@yourhospital.com",
                    "email"
                  )}
                </FormFieldCell>
              </FormFieldRow>
            </FormEntryCard>
          );
        })}
      </FormEntryList>
    </SetupStepForm>
  );
}
