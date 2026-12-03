import { getOrganizationHubAddress } from "@okrenahealth/config/environment";

export const ORGANIZATION_APP_ROUTES = {
  registration: "/",
  signIn: "/sign-in",
  forgotPassword: "/forgot-password",
  application: "/onboarding",
  accountSecurity: "/account/security",
  organizationSettings: "/settings",
  team: "/team",
  products: "/products",
  product: "healthschedule",
} as const;

export function getOrganizationAppAddress(): string | undefined {
  return getOrganizationHubAddress();
}
