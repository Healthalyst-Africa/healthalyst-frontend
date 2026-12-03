"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { PlatformSession } from "@okrenahealth/platform-api/authentication-service";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { BrandLoader } from "@okrenahealth/ui/components/brand-loader";
import { StatusPanel } from "@okrenahealth/ui/components/status-panel";
import OrganizationOnboardingLayout from "~/components/ui/organization-onboarding-layout";
import { BRAND_MARK_SOURCE } from "~/config/brand";
import { ORGANIZATION_ROUTES } from "~/config/routes";
import { ORGANIZATION_SETTINGS_PERMISSIONS } from "~/features/organization-settings/config/organization-settings";
import { OrganizationWorkspaceShell } from "~/features/organization-workspace/components/organization-workspace-shell";
import { usePlatformSession } from "~/infrastructure/auth/platform-session-provider";
import { APPROVED_ORGANIZATION_STATUS } from "~/shared/organization/config/organization-status";
import { findActiveMembership } from "~/shared/organization/utilities/find-active-membership";

export type OrganizationSettingsContext = {
  platformSession: PlatformSession;
  organizationId: string;
  organizationName: string;
  userId: string;
  /** What the signed-in person may do here; the API still checks every request. */
  permissions: readonly string[];
  canEditProfile: boolean;
  canManageBranches: boolean;
};

/**
 * The signed-in frame for organisation settings pages. Only approved
 * organisations reach the content; others keep to their application.
 */
export function OrganizationSettingsFrame({
  children,
}: {
  children: (context: OrganizationSettingsContext) => ReactNode;
}) {
  const router = useRouter();
  const { platformSession, isRestoring, restoreError, restoreSession } =
    usePlatformSession();
  const membership = platformSession
    ? findActiveMembership(platformSession)
    : undefined;
  const isApproved =
    membership?.organization.status === APPROVED_ORGANIZATION_STATUS;

  useEffect(() => {
    if (isRestoring || restoreError) return;
    if (!platformSession) {
      router.replace(ORGANIZATION_ROUTES.signIn);
    } else if (!isApproved) {
      router.replace(ORGANIZATION_ROUTES.onboarding);
    }
  }, [isApproved, isRestoring, platformSession, restoreError, router]);

  if (restoreError) {
    return (
      <OrganizationOnboardingLayout>
        <StatusPanel
          tone="error"
          title="We could not restore your sign-in"
          message="Try again. If the problem continues, sign in again."
          action={
            <ActionButton
              type="button"
              variant="outline"
              isLoading={isRestoring}
              loadingText="Checking your sign-in"
              onClick={() => void restoreSession()}
            >
              Try again
            </ActionButton>
          }
        />
      </OrganizationOnboardingLayout>
    );
  }

  if (!platformSession || !membership || !isApproved) {
    return (
      <BrandLoader
        markSource={BRAND_MARK_SOURCE}
        label={
          isRestoring ? "Checking your sign-in" : "Opening your organisation"
        }
      />
    );
  }

  const permissions = platformSession.activeContext.permissions ?? [];

  return (
    <OrganizationWorkspaceShell platformSession={platformSession}>
      {children({
        platformSession,
        organizationId: membership.organization.id,
        organizationName: membership.organization.name,
        userId: platformSession.user.id,
        permissions,
        canEditProfile: permissions.includes(
          ORGANIZATION_SETTINGS_PERMISSIONS.updateProfile
        ),
        canManageBranches: permissions.includes(
          ORGANIZATION_SETTINGS_PERMISSIONS.manageBranches
        ),
      })}
    </OrganizationWorkspaceShell>
  );
}
