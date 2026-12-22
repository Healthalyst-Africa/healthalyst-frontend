import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrganizationOnboardingPreviewPage from "~/features/organization-application/components/organization-onboarding-preview-page";

export const metadata: Metadata = {
  title: "Onboarding preview",
  robots: { index: false, follow: false },
};

/** Temporary design preview of onboarding; never served in production. */
export default function OnboardingPreviewRoute() {
  if (process.env.NODE_ENV === "production") notFound();
  return <OrganizationOnboardingPreviewPage />;
}
