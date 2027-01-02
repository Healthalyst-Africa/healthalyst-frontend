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
import { resolveProductAccess } from "~/features/product-access/utilities/resolve-product-access";
import { usePlatformSession } from "~/infrastructure/auth/platform-session-provider";

/**
 * Picks HealthSchedule's first screen from the Okrena Health sign-in made in
 * the organisation app: the sign-in options, the organisation's application
 * status, or the workspace once HealthSchedule confirms it can open. An
 * approved organisation lands on its dashboard whether or not the hub's
 * setup is finished; the dashboard itself says what is still to be done.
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

  return (
    <HealthScheduleWorkspace
      platformSession={platformSession}
      organization={productAccess.organization}
    >
      {children}
    </HealthScheduleWorkspace>
  );
}
