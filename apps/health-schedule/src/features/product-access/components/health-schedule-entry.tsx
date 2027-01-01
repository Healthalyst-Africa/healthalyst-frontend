"use client";

import type { ReactNode } from "react";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { BrandLoader } from "@okrenahealth/ui/components/brand-loader";
import { StateNotice } from "@okrenahealth/ui/components/notice-banner";
import { BRAND_MARK_SOURCE } from "~/config/brand";
import {
  ProductAccessNotice,
  StatusPageLayout,
} from "~/features/product-access/components/product-access-notice";
import { HealthScheduleWorkspace } from "~/features/product-access/components/health-schedule-workspace";
import { OrganizationSetupWelcome } from "~/features/product-access/components/organization-setup-welcome";
import { useOrganizationSetupProgressQuery } from "~/features/product-access/hooks/use-organization-setup-progress";
import { resolveProductAccess } from "~/features/product-access/utilities/resolve-product-access";
import { usePlatformSession } from "~/infrastructure/auth/platform-session-provider";

/**
 * Picks HealthSchedule's first screen from the Okrena Health sign-in made in
 * the organisation app: the sign-in options, the organisation's application
 * status, or the workspace once HealthSchedule confirms it can open.
 */
export function HealthScheduleEntry({
  signedOutView,
  children,
}: {
  /** Shown when nobody is signed in. */
  signedOutView: ReactNode;
  /** The page to show once the workspace opens. */
  children: ReactNode;
}) {
  const { platformSession, isRestoring, restoreError, restoreSession } =
    usePlatformSession();
  const productAccess = platformSession
    ? resolveProductAccess(platformSession)
    : null;
  const isApproved = productAccess?.status === "ready";
  const setupProgressQuery = useOrganizationSetupProgressQuery({
    organizationId: isApproved ? productAccess.organization.id : "",
  });

  if (isRestoring) {
    return (
      <BrandLoader
        markSource={BRAND_MARK_SOURCE}
        label="Checking your Okrena Health sign-in"
      />
    );
  }

  if (restoreError) {
    return (
      <StatusPageLayout>
        <StateNotice
          tone="error"
          title="We could not check your sign-in"
          action={
            <ActionButton type="button" onClick={() => void restoreSession()}>
              Try again
            </ActionButton>
          }
        >
          <p>{restoreError.message}</p>
        </StateNotice>
      </StatusPageLayout>
    );
  }

  if (!platformSession || !productAccess) return signedOutView;

  if (productAccess.status !== "ready") {
    return <ProductAccessNotice productAccess={productAccess} />;
  }

  if (setupProgressQuery.isPending) {
    return (
      <BrandLoader
        markSource={BRAND_MARK_SOURCE}
        label="Checking your organisation's setup"
      />
    );
  }

  // An approved organisation whose setup is unfinished has no branch,
  // department, service or member for the workspace to show, so it is met by
  // the welcome instead. A failed check opens the workspace rather than
  // locking the organisation out of its own product; the API refuses
  // anything it may not do.
  if (!setupProgressQuery.isError && !setupProgressQuery.data?.completedAt) {
    return (
      <OrganizationSetupWelcome
        organizationName={productAccess.organization.name}
      />
    );
  }

  return (
    <HealthScheduleWorkspace
      platformSession={platformSession}
      organization={productAccess.organization}
    >
      {children}
    </HealthScheduleWorkspace>
  );
}
