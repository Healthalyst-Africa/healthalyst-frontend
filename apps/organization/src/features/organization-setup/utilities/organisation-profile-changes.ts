import type { OrganisationStepValues } from "~/features/organization-setup/schemas/organization-setup-schemas";
import type {
  OrganizationProfileChanges,
  PlatformOrganizationProfile,
} from "~/features/organization-management/types/organization-management";

/**
 * What the first setup step would change about the organisation's profile.
 *
 * Only fields the person actually edited are returned. The platform locks
 * some of them once it has set them -- the email address, for one -- and
 * refuses the whole request if an untouched locked field is sent back, so
 * sending the form wholesale would fail for nothing.
 *
 * The profile holds an absent value as null and the form holds it as an
 * empty string; those mean the same thing here and are not a change.
 */
export function organisationProfileChanges(
  values: OrganisationStepValues,
  profile: Pick<
    PlatformOrganizationProfile,
    "tradingName" | "email" | "phone" | "addressLine" | "stateCode" | "lga"
  >
): OrganizationProfileChanges {
  const changes: OrganizationProfileChanges = {};
  if (values.tradingName !== profile.tradingName) {
    changes.tradingName = values.tradingName;
  }
  if (values.email !== (profile.email ?? "")) changes.email = values.email;
  if (values.phone !== (profile.phone ?? "")) changes.phone = values.phone;
  if (values.address !== (profile.addressLine ?? "")) {
    changes.addressLine = values.address;
  }
  if (values.stateCode !== (profile.stateCode ?? "")) {
    changes.stateCode = values.stateCode;
  }
  if (values.localGovernmentArea !== (profile.lga ?? "")) {
    changes.lga = values.localGovernmentArea || null;
  }
  return changes;
}
