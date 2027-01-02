import { z } from "zod";
import { toPlatformApiError } from "@okrenahealth/platform-api/api-error";
import { getPlatformHttpClient } from "@okrenahealth/platform-api/http-client";

const SETUP_PROGRESS_ENDPOINT = "/v1/organization/setup";

/**
 * The organisation hub owns setting an organisation up and reports far more
 * than this. HealthSchedule asks one question only — is it finished? — so it
 * reads the one field it needs and ignores the rest.
 */
const organizationSetupProgressSchema = z.object({
  completedAt: z.string().nullable(),
});

export type OrganizationSetupProgress = z.infer<
  typeof organizationSetupProgressSchema
>;

export const ORGANIZATION_SETUP_PROGRESS_QUERY_KEY =
  "organization-setup-progress";

/** How far the organisation has got through the hub's setup wizard. */
export async function getOrganizationSetupProgress(): Promise<OrganizationSetupProgress> {
  try {
    const response = await getPlatformHttpClient().get<unknown>(
      SETUP_PROGRESS_ENDPOINT
    );
    const progress = organizationSetupProgressSchema.safeParse(response.data);
    if (!progress.success) {
      throw new Error("The organisation's setup progress could not be read.");
    }
    return progress.data;
  } catch (requestError) {
    throw toPlatformApiError(
      requestError,
      "We could not check your organisation's setup."
    );
  }
}
