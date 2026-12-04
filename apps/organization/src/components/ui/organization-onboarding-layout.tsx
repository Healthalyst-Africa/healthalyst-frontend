import type { ReactNode } from "react";
import Link from "next/link";
import { OnboardingLayout } from "@okrenahealth/ui/components/onboarding-layout";
import { Wordmark } from "@okrenahealth/ui/components/wordmark";
import { BRAND_NAME } from "~/config/brand";
import { ORGANIZATION_ROUTES } from "~/config/routes";

export default function OrganizationOnboardingLayout({
  children,
  progress,
  compactProgress,
  actions,
}: {
  children: ReactNode;
  progress?: ReactNode;
  compactProgress?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <OnboardingLayout
      brand={
        <Link
          href={ORGANIZATION_ROUTES.onboarding}
          className="flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label={`${BRAND_NAME} organisation onboarding`}
        >
          <Wordmark name={BRAND_NAME} size="small" />
        </Link>
      }
      progress={progress}
      compactProgress={compactProgress}
      actions={actions}
    >
      {children}
    </OnboardingLayout>
  );
}
