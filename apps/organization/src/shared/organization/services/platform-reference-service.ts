import { PUBLIC_PLATFORM_REQUEST } from "@okrenahealth/platform-api/config";
import { toPlatformApiError } from "@okrenahealth/platform-api/api-error";
import { getPlatformHttpClient } from "@okrenahealth/platform-api/http-client";
import {
  PLATFORM_REFERENCE_ENDPOINTS,
  UNEXPECTED_REFERENCE_RESPONSE_MESSAGE,
} from "~/shared/organization/config/platform-reference";
import {
  nigerianStatesResponseSchema,
  organizationTypesResponseSchema,
  type PlatformNigerianState,
  type PlatformOrganizationTypeReference,
} from "~/shared/organization/schemas/platform-reference-schema";

/** `GET /v1/reference/organization-types` for onboarding document rules. */
export async function getPlatformOrganizationTypes(): Promise<
  PlatformOrganizationTypeReference[]
> {
  try {
    const response = await getPlatformHttpClient().get<unknown>(
      PLATFORM_REFERENCE_ENDPOINTS.organizationTypes,
      PUBLIC_PLATFORM_REQUEST
    );
    const organizationTypes = organizationTypesResponseSchema.safeParse(
      response.data
    );
    if (!organizationTypes.success) {
      throw new Error(UNEXPECTED_REFERENCE_RESPONSE_MESSAGE);
    }
    return organizationTypes.data.data;
  } catch (error) {
    throw toPlatformApiError(
      error,
      "We could not load the organisation types. Try again shortly."
    );
  }
}

/** `GET /v1/reference/states` for current Nigerian state codes and names. */
export async function getPlatformNigerianStates(): Promise<
  PlatformNigerianState[]
> {
  try {
    const response = await getPlatformHttpClient().get<unknown>(
      PLATFORM_REFERENCE_ENDPOINTS.states,
      PUBLIC_PLATFORM_REQUEST
    );
    const states = nigerianStatesResponseSchema.safeParse(response.data);
    if (!states.success) throw new Error(UNEXPECTED_REFERENCE_RESPONSE_MESSAGE);
    return states.data.data;
  } catch (error) {
    throw toPlatformApiError(
      error,
      "We could not load the list of Nigerian states. Try again shortly."
    );
  }
}
