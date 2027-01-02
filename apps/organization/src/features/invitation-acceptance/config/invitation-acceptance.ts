export const UNEXPECTED_INVITATION_RESPONSE =
  "We received an unexpected invitation response from Okrena Health. Contact Okrena Health for help.";

export function getInvitationEndpoint(invitationToken: string): string {
  return `/v1/invitations/${encodeURIComponent(invitationToken)}`;
}

export const INVITATION_PREVIEW_QUERY_KEY = "platform-invitation-preview";

/** The Platform API's status when an invitation link is used up or expired. */
export const INVITATION_GONE_STATUS = 410;

export const POLICY_VERSIONS_ENDPOINT = "/v1/reference/policies";

export const POLICY_AGREEMENT_LABEL =
  "I accept the Okrena Health terms of service, privacy notice and data processing agreement on behalf of this organisation.";
