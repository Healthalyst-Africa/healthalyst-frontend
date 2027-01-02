import { getOrganizationHubAddress } from "@okrenahealth/config/environment";

/** Okrena Health sets organisations up; newcomers reach the team here. */
export const OKRENA_HEALTH_CONTACT_ADDRESS = "https://okrenahealth.com/contact";

export const ORGANIZATION_APP_ROUTES = {
  signIn: "/sign-in",
  forgotPassword: "/forgot-password",
  application: "/onboarding",
  organizationSetup: "/onboarding/setup",
  accountSecurity: "/account/security",
  organizationSettings: "/settings",
  team: "/team",
  products: "/products",
  product: "healthschedule",
} as const;

export function getOrganizationAppAddress(): string | undefined {
  return getOrganizationHubAddress();
}
