import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrganizationSetupPage from "~/features/organization-setup/components/organization-setup-page";

export const metadata: Metadata = {
  title: "Organisation setup",
  robots: { index: false, follow: false },
};

/** The nine setup screens, not yet connected; never served in production. */
export default function OrganizationSetupRoute() {
  if (process.env.NODE_ENV === "production") notFound();
  return <OrganizationSetupPage />;
}
