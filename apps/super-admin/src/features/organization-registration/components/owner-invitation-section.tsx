"use client";

import { useState, type FormEvent } from "react";
import { ChangeEmailIcon, ResendIcon } from "@okrenahealth/icons";
import { PlatformApiError } from "@okrenahealth/platform-api/api-error";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { FeedbackDialog } from "@okrenahealth/ui/components/feedback-dialog";
import { FormDialog } from "@okrenahealth/ui/components/form-dialog";
import { HintText } from "@okrenahealth/ui/components/hint-text";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { SummaryDetailList } from "@okrenahealth/ui/components/review-summary";
import { StatusLabel } from "@okrenahealth/ui/components/status-label";
import { StepUpDialog } from "@okrenahealth/ui/components/step-up-dialog";
import { TextAreaField } from "@okrenahealth/ui/components/text-area-field";
import { TextField } from "@okrenahealth/ui/components/text-field";
import {
  ORGANIZATION_REGISTRATION_LIMITS,
  ORGANIZATION_REGISTRATION_ROLES,
  OWNER_INVITATION_DATE_FORMATTER,
  OWNER_INVITATION_ERROR_MESSAGES,
  OWNER_INVITATION_STATUS_TAGS,
} from "~/features/organization-registration/config/organization-registration";
import {
  useInviteDifferentOwnerMutation,
  useResendOwnerInvitationMutation,
} from "~/features/organization-registration/hooks/use-organization-registration";
import {
  differentOwnerFormSchema,
  type OwnerInvitation,
} from "~/features/organization-registration/schemas/organization-registration-schemas";
import { STAFF_AUTHENTICATOR_CONFIGURATION } from "~/features/staff-auth/config/staff-sign-in";
import { useStepUpProtection } from "~/features/staff-auth/hooks/use-step-up-protection";
import type { StaffIdentity } from "~/features/staff-auth/types/staff-identity";

const FIELD_ORDER = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "reason",
] as const;
const FIELD_IDENTIFIER_PREFIX = "different-owner";

function describeError(error: Error): string {
  if (error instanceof PlatformApiError && error.code === "OWNER_EXISTS") {
    return OWNER_INVITATION_ERROR_MESSAGES.ownerExists;
  }
  return error.message;
}

/**
 * For an organisation Okrena Health registered: where its owner's invitation
 * stands, with resending it and inviting someone else while it is unanswered.
 */
export function OwnerInvitationSection({
  organizationId,
  organizationName,
  invitation,
  staffIdentity,
}: {
  organizationId: string;
  organizationName: string;
  invitation: OwnerInvitation;
  staffIdentity: StaffIdentity;
}) {
  const resendMutation = useResendOwnerInvitationMutation(staffIdentity);
  const inviteMutation = useInviteDifferentOwnerMutation(staffIdentity);
  const stepUpProtection = useStepUpProtection();
  const [isInviting, setIsInviting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const canManage = ORGANIZATION_REGISTRATION_ROLES.some((role) =>
    staffIdentity.platformRoles.includes(role)
  );
  const isUnanswered =
    invitation.status === "PENDING" || invitation.status === "EXPIRED";
  const sendsLeft = Math.max(
    ORGANIZATION_REGISTRATION_LIMITS.invitationSendLimit - invitation.sendCount,
    0
  );
  const ownerName = `${invitation.firstName} ${invitation.lastName}`;
  const isBusy =
    resendMutation.isPending ||
    inviteMutation.isPending ||
    stepUpProtection.isAwaitingCode;

  async function resend() {
    inviteMutation.reset();
    await stepUpProtection.runProtected({
      description: `resend the invitation to ${ownerName}`,
      run: async () => {
        await resendMutation.mutateAsync(organizationId);
        setConfirmation(
          `We sent ${ownerName} a new link. It works for 7 days, and the earlier link no longer does.`
        );
      },
    });
  }

  function changeInviting(open: boolean) {
    if (!open && (inviteMutation.isPending || stepUpProtection.isAwaitingCode))
      return;
    if (open) {
      inviteMutation.reset();
      resendMutation.reset();
      setFieldErrors({});
    }
    setIsInviting(open);
  }

  async function handleInvite(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const formElement = formEvent.currentTarget;
    const formData = new FormData(formElement);
    const result = differentOwnerFormSchema.safeParse({
      firstName: formData.get("firstName") ?? "",
      lastName: formData.get("lastName") ?? "",
      email: formData.get("email") ?? "",
      phone: formData.get("phone") ?? "",
      reason: formData.get("reason") ?? "",
    });
    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errors[String(issue.path[0])] ??= issue.message;
      }
      setFieldErrors(errors);
      const firstInvalidField = FIELD_ORDER.find(
        (fieldName) => errors[fieldName]
      );
      formElement
        .querySelector<HTMLElement>(
          `#${FIELD_IDENTIFIER_PREFIX}-${firstInvalidField}`
        )
        ?.focus();
      return;
    }
    setFieldErrors({});
    const details = result.data;
    await stepUpProtection.runProtected({
      description: `invite ${details.firstName} ${details.lastName} to own ${organizationName}`,
      run: async () => {
        await inviteMutation.mutateAsync({ organizationId, details });
        setIsInviting(false);
        setConfirmation(
          `We emailed ${details.firstName} ${details.lastName} an invitation to own ${organizationName}. ${ownerName}'s invitation no longer works.`
        );
      },
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <StatusLabel {...OWNER_INVITATION_STATUS_TAGS[invitation.status]} />
      </div>
      <SummaryDetailList
        details={[
          { label: "Owner", value: ownerName },
          { label: "Email address", value: invitation.email ?? "Not recorded" },
          {
            label: invitation.status === "EXPIRED" ? "Expired" : "Link expires",
            value: OWNER_INVITATION_DATE_FORMATTER.format(
              new Date(invitation.expiresAt)
            ),
          },
          {
            label: "Sent",
            value: `${invitation.sendCount} of ${ORGANIZATION_REGISTRATION_LIMITS.invitationSendLimit} times`,
          },
        ]}
      />

      {resendMutation.error && !stepUpProtection.isAwaitingCode && (
        <NoticeBanner tone="error" title="The invitation was not resent">
          {describeError(resendMutation.error)}
        </NoticeBanner>
      )}

      {canManage && isUnanswered && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-3">
            <ActionButton
              type="button"
              variant="outline"
              leadingIcon={<ResendIcon />}
              disabled={sendsLeft === 0 || isBusy}
              isLoading={resendMutation.isPending}
              loadingText="Resending invitation"
              onClick={() => void resend()}
            >
              Resend invitation
            </ActionButton>
            <ActionButton
              type="button"
              variant="outline"
              leadingIcon={<ChangeEmailIcon />}
              disabled={isBusy}
              onClick={() => changeInviting(true)}
            >
              Invite a different owner
            </ActionButton>
          </div>
          <HintText>
            {sendsLeft === 0
              ? "This invitation has been sent as many times as allowed. Invite the owner again with a corrected email address, or someone else."
              : "Resending gives a new link for 7 days. If the email address was wrong, invite a different owner with the right one."}
          </HintText>
        </div>
      )}

      <FormDialog
        open={isInviting}
        onOpenChange={changeInviting}
        title="Invite a different owner"
        description={`${ownerName}'s invitation stops working, and we email the person you name here.`}
        submitLabel="Send invitation"
        submittingLabel="Sending invitation"
        isSubmitting={inviteMutation.isPending}
        error={
          inviteMutation.error && !stepUpProtection.isAwaitingCode
            ? describeError(inviteMutation.error)
            : ""
        }
        onSubmit={(formEvent) => void handleInvite(formEvent)}
      >
        <TextField
          id={`${FIELD_IDENTIFIER_PREFIX}-firstName`}
          name="firstName"
          label="First name"
          autoComplete="off"
          maxLength={ORGANIZATION_REGISTRATION_LIMITS.ownerNamePart}
          required
          error={fieldErrors.firstName}
        />
        <TextField
          id={`${FIELD_IDENTIFIER_PREFIX}-lastName`}
          name="lastName"
          label="Last name"
          autoComplete="off"
          maxLength={ORGANIZATION_REGISTRATION_LIMITS.ownerNamePart}
          required
          error={fieldErrors.lastName}
        />
        <TextField
          id={`${FIELD_IDENTIFIER_PREFIX}-email`}
          name="email"
          type="email"
          label="Work email address"
          autoComplete="off"
          maxLength={ORGANIZATION_REGISTRATION_LIMITS.emailAddress}
          required
          error={fieldErrors.email}
        />
        <TextField
          id={`${FIELD_IDENTIFIER_PREFIX}-phone`}
          name="phone"
          type="tel"
          label="Mobile number"
          autoComplete="off"
          error={fieldErrors.phone}
        />
        <TextAreaField
          id={`${FIELD_IDENTIFIER_PREFIX}-reason`}
          name="reason"
          label="Reason"
          description="For example, the email address was mistyped. Recorded in the organisation's history."
          rows={3}
          maxLength={ORGANIZATION_REGISTRATION_LIMITS.reasonMaximumLength}
          required
          error={fieldErrors.reason}
        />
      </FormDialog>

      <StepUpDialog
        {...stepUpProtection.dialog}
        completingLabel="Sending invitation"
        authenticatorCodeLength={STAFF_AUTHENTICATOR_CONFIGURATION.codeLength}
        recoveryCodeMaximumLength={
          STAFF_AUTHENTICATOR_CONFIGURATION.recoveryCodeMaximumLength
        }
      />

      {confirmation && (
        <FeedbackDialog
          open
          onOpenChange={(open) => !open && setConfirmation(null)}
          tone="success"
          title="Invitation sent"
          description={confirmation}
          primaryAction={{
            label: "Done",
            onSelect: () => setConfirmation(null),
          }}
        />
      )}
    </div>
  );
}
