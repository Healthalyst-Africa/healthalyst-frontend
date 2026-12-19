"use client";
import { BrandLoader } from "@okrenahealth/ui/components/brand-loader";
import { BRAND_MARK_SOURCE } from "~/config/brand";

import { Suspense, useState } from "react";
import { AddIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import { useStaffSession } from "~/infrastructure/auth/staff-session-provider";
import { useOrganizationDirectory } from "~/features/organization-oversight/hooks/use-organization-directory";
import { OrganizationApplicationsTable } from "~/features/organization-oversight/components/organization-applications-table";
import { ReviewApplicationSheet } from "~/features/organization-oversight/components/review-application-sheet";
import { useOpenApplication } from "~/features/organization-oversight/hooks/use-open-application";
import { RegisterOrganizationSheet } from "~/features/organization-registration/components/register-organization-sheet";
import { ORGANIZATION_REGISTRATION_ROLES } from "~/features/organization-registration/config/organization-registration";

import type { StaffIdentity } from "~/features/staff-auth/types/staff-identity";

export function OrganizationDirectoryPage() {
  const { staffIdentity } = useStaffSession();
  if (!staffIdentity) return null;
  return (
    <Suspense
      fallback={
        <BrandLoader
          markSource={BRAND_MARK_SOURCE}
          label="Loading organisations"
          presentation="inline"
        />
      }
    >
      <OrganizationsList staffIdentity={staffIdentity} />
    </Suspense>
  );
}

function OrganizationsList({
  staffIdentity,
}: {
  staffIdentity: StaffIdentity;
}) {
  const { searchTerm, organizationsQuery, matchingOrganizations } =
    useOrganizationDirectory(staffIdentity);
  const { openApplication, setOpenApplication } = useOpenApplication(
    matchingOrganizations
  );
  const [isRegistering, setIsRegistering] = useState(false);
  const canRegister = ORGANIZATION_REGISTRATION_ROLES.some((role) =>
    staffIdentity.platformRoles.includes(role)
  );
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-title font-normal tracking-tight">
            Organisations
          </h1>
          <p className="mt-2 text-lede text-muted-foreground">
            Registration details and current access decisions.
          </p>
        </div>
        {canRegister && (
          <ActionButton
            type="button"
            leadingIcon={<AddIcon />}
            onClick={() => setIsRegistering(true)}
          >
            Register organisation
          </ActionButton>
        )}
      </div>
      {canRegister && (
        <RegisterOrganizationSheet
          open={isRegistering}
          onOpenChange={setIsRegistering}
          staffIdentity={staffIdentity}
          onViewOrganization={setOpenApplication}
        />
      )}
      <OrganizationApplicationsTable
        applications={matchingOrganizations}
        isLoading={organizationsQuery.isPending}
        errorMessage={organizationsQuery.error?.message}
        onRetry={() => void organizationsQuery.refetch()}
        searchTerm={searchTerm}
        onSelectApplication={(application) =>
          setOpenApplication(application.id)
        }
      />
      {openApplication && (
        <ReviewApplicationSheet
          key={openApplication.id}
          application={openApplication}
          staffIdentity={staffIdentity}
          open
          onOpenChange={(isOpen) => !isOpen && setOpenApplication(null)}
          returnLabel="Back to organisations"
        />
      )}
    </>
  );
}
