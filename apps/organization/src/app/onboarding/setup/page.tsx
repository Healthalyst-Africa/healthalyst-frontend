import type { Metadata } from "next";
import OrganizationSetupPage from "~/features/organization-setup/components/organization-setup-page";

export const metadata: Metadata = {
  title: "Organisation setup",
  robots: { index: false, follow: false },
};

/** Nine-step setup wizard for newly approved organisations. Requires sign-in. */
export default function OrganizationSetupRoute() {
  return <OrganizationSetupPage />;
}
