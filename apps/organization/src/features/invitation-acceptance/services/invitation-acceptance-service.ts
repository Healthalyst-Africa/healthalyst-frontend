import { PUBLIC_PLATFORM_REQUEST } from "@okrenahealth/platform-api/config";
import { getPlatformHttpClient } from "@okrenahealth/platform-api/http-client";
import { toPlatformApiError } from "@okrenahealth/platform-api/api-error";
import {
  getInvitationEndpoint,
  POLICY_VERSIONS_ENDPOINT,
  UNEXPECTED_INVITATION_RESPONSE,
} from "~/features/invitation-acceptance/config/invitation-acceptance";
import {
  invitationAcceptanceSchema,
  invitationPreviewSchema,
  policyVersionsSchema,
  type InvitationAcceptance,
  type InvitationPreview,
} from "~/features/invitation-acceptance/schemas/invitation-acceptance-schemas";

/** Who invited the person and where, without signing in. */
export async function getInvitationPreview(
  invitationToken: string
): Promise<InvitationPreview> {
  try {
    const response = await getPlatformHttpClient().get<unknown>(
      getInvitationEndpoint(invitationToken),
      PUBLIC_PLATFORM_REQUEST
    );
    const preview = invitationPreviewSchema.safeParse(response.data);
    if (!preview.success) throw new Error(UNEXPECTED_INVITATION_RESPONSE);
    return preview.data;
  } catch (error) {
    throw toPlatformApiError(error, "We could not open this invitation.");
  }
}

/** `GET /v1/reference/policies`: the versions an organisation's owner accepts. */
async function getPolicyVersions() {
  const response = await getPlatformHttpClient().get<unknown>(
    POLICY_VERSIONS_ENDPOINT,
    PUBLIC_PLATFORM_REQUEST
  );
  const policyVersions = policyVersionsSchema.safeParse(response.data);
  if (!policyVersions.success) throw new Error(UNEXPECTED_INVITATION_RESPONSE);
  return policyVersions.data;
}

/**
 * Accept as a new person by choosing a password, or as the signed-in person
 * when no password is given. The Platform API decides which applies. The
 * owner of an organisation Okrena Health registered also accepts the current
 * policies, which are read just before sending.
 */
export async function acceptInvitation(
  invitationToken: string,
  { password, acceptsPolicies }: { password?: string; acceptsPolicies: boolean }
): Promise<InvitationAcceptance> {
  try {
    const policies = acceptsPolicies ? await getPolicyVersions() : undefined;
    const body = {
      ...(password === undefined ? {} : { password }),
      ...(policies ? { policies } : {}),
    };
    const response = await getPlatformHttpClient().post<unknown>(
      `${getInvitationEndpoint(invitationToken)}/accept`,
      Object.keys(body).length > 0 ? body : undefined,
      password === undefined ? undefined : PUBLIC_PLATFORM_REQUEST
    );
    const acceptance = invitationAcceptanceSchema.safeParse(response.data);
    if (!acceptance.success) throw new Error(UNEXPECTED_INVITATION_RESPONSE);
    return acceptance.data;
  } catch (error) {
    throw toPlatformApiError(error, "We could not accept this invitation.");
  }
}
