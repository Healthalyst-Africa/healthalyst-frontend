import { PUBLIC_PLATFORM_REQUEST } from "@okrenahealth/platform-api/config";
import { toPlatformApiError } from "@okrenahealth/platform-api/api-error";
import { getPlatformHttpClient } from "@okrenahealth/platform-api/http-client";
import {
  ORGANIZATION_REGISTRATION_ENDPOINTS,
  OWNER_INVITATION_ERROR_MESSAGES,
  REGISTRATION_ERROR_MESSAGES,
} from "~/features/organization-registration/config/organization-registration";
import {
  createdOrganizationSchema,
  localGovernmentAreasResponseSchema,
  ownerInvitationSchema,
  statesResponseSchema,
  toCreateOrganizationRequest,
  type CreatedOrganization,
  type DifferentOwnerDetails,
  type OrganizationRegistrationDetails,
  type OwnerInvitation,
  type ReferenceState,
} from "~/features/organization-registration/schemas/organization-registration-schemas";

/** `GET /v1/reference/states`: Nigeria's states and the Federal Capital Territory. */
export async function getReferenceStates(): Promise<ReferenceState[]> {
  try {
    const response = await getPlatformHttpClient().get<unknown>(
      ORGANIZATION_REGISTRATION_ENDPOINTS.states,
      PUBLIC_PLATFORM_REQUEST
    );
    return statesResponseSchema.parse(response.data).data;
  } catch (error) {
    throw toPlatformApiError(error, REGISTRATION_ERROR_MESSAGES.statesFallback);
  }
}

/** `GET /v1/reference/states/{code}/lgas`: one state's local government areas. */
export async function getLocalGovernmentAreas(
  stateCode: string
): Promise<string[]> {
  try {
    const response = await getPlatformHttpClient().get<unknown>(
      ORGANIZATION_REGISTRATION_ENDPOINTS.localGovernmentAreas(stateCode),
      PUBLIC_PLATFORM_REQUEST
    );
    return localGovernmentAreasResponseSchema.parse(response.data).data;
  } catch (error) {
    throw toPlatformApiError(
      error,
      REGISTRATION_ERROR_MESSAGES.localGovernmentAreasFallback
    );
  }
}

/**
 * `POST /v1/admin/organizations`: creates the organisation, active at once,
 * with a "Head office" branch, and emails its owner an invitation. Needs a
 * recent authenticator check; never retried automatically.
 */
export async function createOrganization(
  details: OrganizationRegistrationDetails
): Promise<CreatedOrganization> {
  let responseData: unknown;
  try {
    const response = await getPlatformHttpClient().post<unknown>(
      ORGANIZATION_REGISTRATION_ENDPOINTS.create,
      toCreateOrganizationRequest(details)
    );
    responseData = response.data;
  } catch (error) {
    throw toPlatformApiError(error, REGISTRATION_ERROR_MESSAGES.createFallback);
  }
  const createdOrganization = createdOrganizationSchema.safeParse(responseData);
  if (!createdOrganization.success) {
    throw new Error(REGISTRATION_ERROR_MESSAGES.unexpectedResponse);
  }
  return createdOrganization.data;
}

async function postOwnerInvitation(
  endpoint: string,
  body: Record<string, string> | undefined,
  fallbackMessage: string
): Promise<OwnerInvitation> {
  let responseData: unknown;
  try {
    const response = await getPlatformHttpClient().post<unknown>(
      endpoint,
      body
    );
    responseData = response.data;
  } catch (error) {
    throw toPlatformApiError(error, fallbackMessage);
  }
  const invitation = ownerInvitationSchema.safeParse(responseData);
  if (!invitation.success) {
    throw new Error(REGISTRATION_ERROR_MESSAGES.unexpectedResponse);
  }
  return invitation.data;
}

/** `POST …/owner-invitation/resend`: a new link for 7 more days; the old one stops working. */
export function resendOwnerInvitation(
  organizationId: string
): Promise<OwnerInvitation> {
  return postOwnerInvitation(
    ORGANIZATION_REGISTRATION_ENDPOINTS.resendOwnerInvitation(organizationId),
    undefined,
    OWNER_INVITATION_ERROR_MESSAGES.resendFallback
  );
}

/** `POST …/owner-invitation`: invites a different owner; the pending invitation stops working. */
export function inviteDifferentOwner(
  organizationId: string,
  details: DifferentOwnerDetails
): Promise<OwnerInvitation> {
  return postOwnerInvitation(
    ORGANIZATION_REGISTRATION_ENDPOINTS.ownerInvitation(organizationId),
    {
      firstName: details.firstName,
      lastName: details.lastName,
      email: details.email,
      ...(details.phone ? { phone: details.phone } : {}),
      reason: details.reason,
    },
    OWNER_INVITATION_ERROR_MESSAGES.inviteFallback
  );
}
