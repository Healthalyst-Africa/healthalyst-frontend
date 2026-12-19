import type { Metadata } from "next";
import { redirect } from "next/navigation";
import OrganizationCenteredLayout from "~/components/ui/organization-centered-layout";
import { ORGANIZATION_ROUTES } from "~/config/routes";
import { PartnerInvitationLanding } from "~/features/partner-network/components/partner-invitation-landing";

export const metadata: Metadata = {
  title: { absolute: "Join a partner on Okrena Health | Okrena Health" },
  robots: { index: false, follow: false },
};

/**
 * Partner invitation emails link here with `?partnerInvitation=`. Without
 * one, there is nothing to show, so it opens sign-in.
 */
export default async function PartnerInvitationRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { partnerInvitation } = await searchParams;
  const invitationToken =
    typeof partnerInvitation === "string" ? partnerInvitation.trim() : "";
  if (!invitationToken) redirect(ORGANIZATION_ROUTES.home);

  return (
    <OrganizationCenteredLayout pageTitle="You are invited to work together on Okrena Health">
      <PartnerInvitationLanding invitationToken={invitationToken} />
    </OrganizationCenteredLayout>
  );
}
