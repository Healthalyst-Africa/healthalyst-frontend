/**
 * Okrena Health registers organisations itself, so newcomers reach its team
 * on the marketing website's contact page.
 */
export const OKRENA_HEALTH_CONTACT_ADDRESS = "https://okrenahealth.com/contact";

/** Browser routes owned by the organization hub. */
export const ORGANIZATION_ROUTES = {
  /** Sign-in, as at `/sign-in`. */
  home: "/",
  signIn: "/sign-in",
  onboarding: "/onboarding",
  /** Nine-step setup wizard shown to newly approved organisations. */
  organizationSetup: "/onboarding/setup",
  /** What the wizard asks for and how long it takes, shown before it starts. */
  organizationSetupWelcome: "/onboarding/setup/welcome",
  products: "/products",
  accountSecurity: "/account/security",
  organizationSettings: "/settings",
  team: "/team",
  teamRoles: "/team/roles",
  partners: "/partners",
  /** Partner invitation emails link here with `?partnerInvitation=`. */
  partnerInvitation: "/register",
  acceptInvitation: "/invitations/accept",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  /** Email-change links, sent to the new address, open here with `?token=`. */
  confirmEmailChange: "/confirm-email-change",
  verifyEmail: "/verify-email",
} as const;

/** One branch's services and departments in organisation settings. */
export function getBranchSettingsRoute(branchId: string): string {
  return `${ORGANIZATION_ROUTES.organizationSettings}/branches/${encodeURIComponent(branchId)}`;
}
