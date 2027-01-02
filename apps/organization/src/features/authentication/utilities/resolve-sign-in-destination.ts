import type { PlatformSession } from "@okrenahealth/platform-api/authentication-service";
import type { OrganizationProductCode } from "~/shared/organization/config/organization-products";
import { APPROVED_ORGANIZATION_STATUS } from "~/shared/organization/config/organization-status";
import { findActiveMembership } from "~/shared/organization/utilities/find-active-membership";

export type SignInDestination =
  | { kind: "super-admin" }
  | {
      kind: "product";
      productCode: OrganizationProductCode;
      productName: string;
      address: string;
    }
  | { kind: "products" }
  | { kind: "onboarding" }
  | { kind: "setup" };

type SignInDestinationOptions = {
  platformSession: PlatformSession;
  requestedProductCodes: readonly OrganizationProductCode[];
  productAddresses: Partial<Record<OrganizationProductCode, string>>;
  recentlyOpenedProductCode: OrganizationProductCode | null;
};

/**
 * Where a signed-in person goes from the organisation hub. Platform staff go to
 * Super Admin. Approved organisations go to the setup wizard, which redirects
 * to products once setup is complete. Non-approved organisations go to the
 * application tracking page. This only chooses a screen; the Platform API
 * enforces approval and product access on every request.
 */
export function resolveSignInDestination({
  platformSession,
}: SignInDestinationOptions): SignInDestination {
  if (platformSession.platformRoles.length > 0) return { kind: "super-admin" };

  const membership = findActiveMembership(platformSession);
  if (
    !membership ||
    membership.organization.status !== APPROVED_ORGANIZATION_STATUS
  ) {
    return { kind: "onboarding" };
  }

  // Approved organisations go through the setup wizard. The wizard checks
  // whether setup is complete and redirects to products once it is.
  return { kind: "setup" };
}
