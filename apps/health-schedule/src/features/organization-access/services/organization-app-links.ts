import {
  getOrganizationAppAddress,
  ORGANIZATION_APP_ROUTES,
} from "~/config/organization-app";

export type OrganizationAppLinks = {
  signIn: string;
  forgotPassword: string;
  application: string;
  organizationSetup: string;
  accountSecurity: string;
  organizationSettings: string;
  team: string;
  products: string;
};

/**
 * Setting the organisation up, settings and account security
 * are owned by the account hub. Desktop browsers also sign in there; phones,
 * tablets and the installed app sign in on HealthSchedule's own page. Links
 * name HealthSchedule so sign-in opens it afterwards and account security
 * returns here. Every hub page opens in a new browser window.
 */
export function getOrganizationAppLinks(): OrganizationAppLinks | null {
  const organizationAppAddress = getOrganizationAppAddress();
  if (!organizationAppAddress) return null;
  return {
    signIn: `${organizationAppAddress}${ORGANIZATION_APP_ROUTES.signIn}?product=${ORGANIZATION_APP_ROUTES.product}`,
    forgotPassword: `${organizationAppAddress}${ORGANIZATION_APP_ROUTES.forgotPassword}`,
    application: `${organizationAppAddress}${ORGANIZATION_APP_ROUTES.application}`,
    organizationSetup: `${organizationAppAddress}${ORGANIZATION_APP_ROUTES.organizationSetup}`,
    accountSecurity: `${organizationAppAddress}${ORGANIZATION_APP_ROUTES.accountSecurity}?product=${ORGANIZATION_APP_ROUTES.product}`,
    organizationSettings: `${organizationAppAddress}${ORGANIZATION_APP_ROUTES.organizationSettings}`,
    team: `${organizationAppAddress}${ORGANIZATION_APP_ROUTES.team}`,
    products: `${organizationAppAddress}${ORGANIZATION_APP_ROUTES.products}`,
  };
}
