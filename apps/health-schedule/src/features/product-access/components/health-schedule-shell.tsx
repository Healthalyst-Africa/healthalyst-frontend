"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PlatformSession } from "@okrenahealth/platform-api/authentication-service";
import {
  AccountSecurityIcon,
  OrganizationSettingsIcon,
  SignOutIcon,
} from "@okrenahealth/icons";
import { AccountMenu } from "@okrenahealth/ui/components/account-menu";
import { BrandLoader } from "@okrenahealth/ui/components/brand-loader";
import { BrandMark } from "@okrenahealth/ui/components/brand-mark";
import { DashboardShell } from "@okrenahealth/ui/components/dashboard-shell";
import { NoticeBanner } from "@okrenahealth/ui/components/notice-banner";
import { WorkspaceSwitcher } from "@okrenahealth/ui/components/workspace-switcher";
import { BRAND_MARK_SOURCE, BRAND_NAME } from "~/config/brand";
import { BranchPicker } from "~/features/branch-selection/components/branch-picker";
import { useBranchSelection } from "~/features/branch-selection/hooks/use-branch-selection";
import { getOrganizationAppLinks } from "~/features/organization-access/services/organization-app-links";
import { buildHealthScheduleNavigation } from "~/features/product-access/utilities/build-health-schedule-navigation";
import { useHealthScheduleSignOut } from "~/features/product-access/hooks/use-health-schedule-sign-out";
import { PageHelpButton } from "~/features/guided-tours/components/page-help-button";
import { useOrganizationSwitch } from "~/features/product-access/hooks/use-organization-switch";
import { describeRoles } from "~/shared/workspace/role-names";
import { WorkspaceProvider } from "~/shared/workspace/workspace-context";

/**
 * People who can change something in organisation settings: its profile,
 * branches, roles and permissions, or ownership.
 */
const ORGANIZATION_SETTINGS_PERMISSIONS = [
  "org:update",
  "branch:manage",
  "role:read",
  "org:transfer-ownership",
] as const;

/**
 * The frame around every HealthSchedule page for an approved organisation:
 * navigation, the branch picker and the account menu. Pages read the
 * session, permissions and branch through `useWorkspace`.
 */
export function HealthScheduleShell({
  platformSession,
  organizationName,
  children,
}: {
  platformSession: PlatformSession;
  organizationName: string;
  children: ReactNode;
}) {
  const signOutMutation = useHealthScheduleSignOut();
  const { user } = platformSession;
  const organizationSwitch = useOrganizationSwitch();
  const branchSelection = useBranchSelection(platformSession);
  const pathname = usePathname();
  const permissions = useMemo(
    () => platformSession.activeContext.permissions ?? [],
    [platformSession]
  );
  const roleNames = describeRoles(platformSession.activeContext.roles ?? []);
  const canOpenOrganizationSettings = ORGANIZATION_SETTINGS_PERMISSIONS.some(
    (permission) => permissions.includes(permission)
  );
  const [switchingTo, setSwitchingTo] = useState<string | null>(null);
  const organizationAppLinks = getOrganizationAppLinks();
  const navigation = buildHealthScheduleNavigation({
    permissions,
    organizationAppLinks,
    organizations: platformSession.memberships.map(
      (membership) => membership.organization
    ),
    currentOrganizationId: platformSession.activeContext.organizationId,
    switchOrganization: (organization) => {
      setSwitchingTo(organization.name);
      organizationSwitch.mutate(organization.id, {
        onSettled: () => setSwitchingTo(null),
      });
    },
  });

  if (switchingTo) {
    return (
      <BrandLoader
        markSource={BRAND_MARK_SOURCE}
        label={`Switching to ${switchingTo}`}
      />
    );
  }

  return (
    <DashboardShell
      brand={
        <WorkspaceSwitcher
          logo={
            <BrandMark
              source={BRAND_MARK_SOURCE}
              name={BRAND_NAME}
              size="small"
            />
          }
          title="HealthSchedule"
          subtitle={organizationName}
          sections={navigation.switcher}
          linkComponent={Link}
        />
      }
      navigationLabel="HealthSchedule"
      navigationSections={navigation.sidebar}
      navigationLocation={pathname}
      linkComponent={Link}
      toolbar={
        // Until a branch is chosen, the notice below holds the only picker.
        branchSelection.status === "selected" ? (
          <BranchPicker branchSelection={branchSelection} />
        ) : (
          <p className="truncate text-sm font-medium">{organizationName}</p>
        )
      }
      actions={
        <div className="flex items-center gap-2">
          <PageHelpButton />
          <AccountMenu
            fullName={`${user.firstName} ${user.lastName}`}
            emailAddress={user.email ?? ""}
            roleDescription={
              roleNames ? `${roleNames} at ${organizationName}` : undefined
            }
            error={signOutMutation.error?.message}
            actions={[
              // Organisation settings and account security are owned by the
              // organisation hub. They open in a new browser window, so an
              // installed app stays where it was.
              ...(organizationAppLinks && canOpenOrganizationSettings
                ? [
                    {
                      label: "Organisation settings",
                      icon: <OrganizationSettingsIcon aria-hidden="true" />,
                      onSelect: () =>
                        window.open(
                          organizationAppLinks.organizationSettings,
                          "_blank",
                          "noopener"
                        ),
                    },
                  ]
                : []),
              ...(organizationAppLinks
                ? [
                    {
                      label: "Account security",
                      icon: <AccountSecurityIcon aria-hidden="true" />,
                      onSelect: () =>
                        window.open(
                          organizationAppLinks.accountSecurity,
                          "_blank",
                          "noopener"
                        ),
                    },
                  ]
                : []),
              {
                label: "Sign out",
                pendingLabel: "Signing out…",
                isPending: signOutMutation.isPending,
                icon: <SignOutIcon aria-hidden="true" />,
                tone: "destructive",
                onSelect: () => signOutMutation.mutate(),
              },
            ]}
          />
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        {organizationSwitch.isError && (
          <NoticeBanner tone="error" title="We could not switch organisation">
            {organizationSwitch.error.message}
          </NoticeBanner>
        )}
        <WorkspaceProvider
          value={{
            platformSession,
            organizationName,
            permissions,
            branchSelection,
          }}
        >
          {children}
        </WorkspaceProvider>
      </div>
    </DashboardShell>
  );
}
