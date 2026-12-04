"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PageBreadcrumbs } from "@okrenahealth/ui/components/page-breadcrumbs";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { SignOutIcon } from "@okrenahealth/icons";
import { AccountMenu } from "@okrenahealth/ui/components/account-menu";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { BrandLoader } from "@okrenahealth/ui/components/brand-loader";
import { StatusPanel } from "@okrenahealth/ui/components/status-panel";
import { StepUpDialog } from "@okrenahealth/ui/components/step-up-dialog";
import OrganizationOnboardingLayout from "~/components/ui/organization-onboarding-layout";
import { getProductApplicationAddresses } from "~/config/application-addresses";
import { BRAND_MARK_SOURCE } from "~/config/brand";
import { ORGANIZATION_ROUTES } from "~/config/routes";
import { PasswordChangeSection } from "~/features/account-security/components/password-change-section";
import { RecoveryCodesSection } from "~/features/account-security/components/recovery-codes-section";
import { SignedInSessionsSection } from "~/features/account-security/components/signed-in-sessions-section";
import { PLATFORM_SESSIONS_QUERY_KEY } from "~/features/account-security/config/account-security";
import { useStepUpProtection } from "~/features/account-security/hooks/use-step-up-protection";
import { resolveAccountSecurityReturn } from "~/features/account-security/utilities/resolve-account-security-return";
import { CODE_LENGTH } from "~/features/authentication/config/authenticator-enrolment";
import { SIGN_IN_LIMITS } from "~/features/authentication/config/authentication-limits";
import { useSignOutMutation } from "~/features/authentication/hooks/use-sign-in";
import { OrganizationWorkspaceShell } from "~/features/organization-workspace/components/organization-workspace-shell";
import { usePlatformSession } from "~/infrastructure/auth/platform-session-provider";
import type { OrganizationProductCode } from "~/shared/organization/config/organization-products";
import { APPROVED_ORGANIZATION_STATUS } from "~/shared/organization/config/organization-status";
import { findActiveMembership } from "~/shared/organization/utilities/find-active-membership";

/** The signed-in person's password, recovery codes and signed-in devices. */
export function AccountSecurityPage({
  returnProductCode,
}: {
  /** The product that linked here, which "Back" returns to. */
  returnProductCode?: OrganizationProductCode;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    platformSession,
    isRestoring,
    restoreError,
    restoreSession,
    clearPlatformSession,
  } = usePlatformSession();
  const signOutMutation = useSignOutMutation();
  const stepUpProtection = useStepUpProtection();

  useEffect(() => {
    if (!isRestoring && !restoreError && !platformSession) {
      router.replace(ORGANIZATION_ROUTES.signIn);
    }
  }, [isRestoring, platformSession, restoreError, router]);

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

  if (!platformSession) {
    return (
      <BrandLoader
        markSource={BRAND_MARK_SOURCE}
        label="Checking your sign-in"
      />
    );
  }

  const membership = findActiveMembership(platformSession);
  const isApproved =
    membership?.organization.status === APPROVED_ORGANIZATION_STATUS;
  const returnLink = resolveAccountSecurityReturn({
    returnProductCode,
    isApproved,
    productAddresses: getProductApplicationAddresses(),
  });

  const content = (
    <>
      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-2">
          <div className="mb-2">
            <PageBreadcrumbs
              linkComponent={Link}
              trail={[
                {
                  label: returnLink.label,
                  href: returnLink.href,
                  isExternal: returnLink.isProductApplication,
                },
              ]}
              currentPage="Account security"
            />
          </div>
          <h1 className="font-serif text-display font-normal">
            Account security
          </h1>
          <p className="max-w-2xl text-lede text-muted-foreground">
            Change your password, replace your recovery codes and sign out of
            devices you no longer use.
          </p>
        </div>

        <PasswordChangeSection
          runProtected={stepUpProtection.runProtected}
          onPasswordChanged={() =>
            void queryClient.invalidateQueries({
              queryKey: [PLATFORM_SESSIONS_QUERY_KEY, platformSession.user.id],
            })
          }
        />
        {platformSession.user.mfa.totp && (
          <RecoveryCodesSection runProtected={stepUpProtection.runProtected} />
        )}
        <SignedInSessionsSection
          userId={platformSession.user.id}
          runProtected={stepUpProtection.runProtected}
          onSignedOutEverywhere={clearPlatformSession}
        />
      </div>

      <StepUpDialog
        {...stepUpProtection.dialog}
        completingLabel="Saving"
        authenticatorCodeLength={CODE_LENGTH}
        recoveryCodeMaximumLength={SIGN_IN_LIMITS.recoveryCodeMaximum}
      />
    </>
  );

  // Approved organisations get the shared sidebar; organisations under review
  // keep to their application, so they only get a way to sign out.
  if (isApproved) {
    return (
      <OrganizationWorkspaceShell platformSession={platformSession}>
        {content}
      </OrganizationWorkspaceShell>
    );
  }

  return (
    <OrganizationOnboardingLayout
      actions={
        <AccountMenu
          fullName={`${platformSession.user.firstName} ${platformSession.user.lastName}`}
          emailAddress={platformSession.user.email ?? ""}
          error={signOutMutation.error?.message}
          actions={[
            {
              label: "Sign out",
              pendingLabel: "Signing out…",
              isPending: signOutMutation.isPending,
              icon: <SignOutIcon aria-hidden="true" />,
              tone: "destructive",
              onSelect: () =>
                signOutMutation.mutate(undefined, {
                  onSuccess: clearPlatformSession,
                }),
            },
          ]}
        />
      }
    >
      {content}
    </OrganizationOnboardingLayout>
  );
}
