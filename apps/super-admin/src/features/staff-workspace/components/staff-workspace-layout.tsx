"use client";
import { BrandLoader } from "@okrenahealth/ui/components/brand-loader";
import {
  BRAND_LOGO_SOURCE,
  BRAND_MARK_SOURCE,
  BRAND_NAME,
} from "~/config/brand";

import Link from "next/link";
import type { ReactNode } from "react";
import { SignOutIcon } from "@okrenahealth/icons";
import { AccountMenu } from "@okrenahealth/ui/components/account-menu";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { DashboardShell } from "@okrenahealth/ui/components/dashboard-shell";
import { NotificationPanel } from "@okrenahealth/ui/components/notification-panel";
import { SearchField } from "@okrenahealth/ui/components/search-field";
import { BrandMark } from "@okrenahealth/ui/components/brand-mark";
import { useStaffWorkspace } from "~/features/staff-workspace/hooks/use-staff-workspace";
import { filterWorkspaceNavigation } from "~/features/staff-workspace/utilities/filter-workspace-navigation";

export function StaffWorkspaceLayout({ children }: { children: ReactNode }) {
  const {
    pathname,
    staffIdentity,
    status,
    sessionError,
    restoreSession,
    signOutError,
    isSigningOut,
    organizationSearch,
    setOrganizationSearch,
    handleSignOut,
    handleOrganizationSearch,
  } = useStaffWorkspace();

  if (status === "loading") {
    return (
      <BrandLoader
        markSource={BRAND_MARK_SOURCE}
        label="Checking your staff session"
      />
    );
  }

  if (status === "error") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-destructive" role="alert">
          {sessionError}
        </p>
        <ActionButton
          type="button"
          variant="outline"
          onClick={() => void restoreSession()}
        >
          Retry session check
        </ActionButton>
      </main>
    );
  }

  if (status !== "authenticated" || !staffIdentity) {
    return (
      <BrandLoader
        markSource={BRAND_MARK_SOURCE}
        label="Opening admin sign in"
      />
    );
  }

  return (
    <DashboardShell
      className="super-admin-dashboard"
      brand={
        <div className="flex w-full flex-col items-start group-data-[collapsible=icon]:items-center">
          {/*
           * "Super Admin" sits in the space above "krenahealth", to the right
           * of the mark's cross: the lettering starts 33.4% across the logo
           * with room left for the descender of the "p" above its tallest letters.
           */}
          <div className="relative group-data-[collapsible=icon]:hidden">
            <BrandMark
              source={BRAND_LOGO_SOURCE}
              name={`${BRAND_NAME} Super Admin`}
              size="large"
            />
            <p
              aria-hidden="true"
              className="absolute bottom-[50%] left-[33.4%] whitespace-nowrap text-xs font-normal leading-none text-muted-foreground"
            >
              Super Admin
            </p>
          </div>
          <BrandMark
            source={BRAND_MARK_SOURCE}
            name={BRAND_NAME}
            size="small"
            className="hidden group-data-[collapsible=icon]:inline-flex"
          />
        </div>
      }
      navigationLabel="Workspace"
      navigationSections={[
        {
          label: "Workspace",
          items: filterWorkspaceNavigation(staffIdentity.platformRoles),
        },
      ]}
      navigationLocation={pathname}
      linkComponent={Link}
      toolbar={
        <form
          role="search"
          onSubmit={handleOrganizationSearch}
          className="w-full max-w-xl"
        >
          <SearchField
            id="dashboard-organization-search"
            aria-label="Search organisations"
            value={organizationSearch}
            onChange={(event) => setOrganizationSearch(event.target.value)}
            placeholder="Search"
          />
        </form>
      }
      actions={
        <div className="flex shrink-0 items-center gap-2">
          <NotificationPanel>
            Staff notifications are not available yet.
          </NotificationPanel>
          <AccountMenu
            fullName={staffIdentity.fullName}
            emailAddress={staffIdentity.emailAddress}
            error={signOutError || undefined}
            actions={[
              {
                label: "Sign out",
                pendingLabel: "Signing out…",
                isPending: isSigningOut,
                icon: <SignOutIcon aria-hidden="true" />,
                tone: "destructive",
                onSelect: () => void handleSignOut(),
              },
            ]}
          />
        </div>
      }
    >
      {children}
    </DashboardShell>
  );
}
