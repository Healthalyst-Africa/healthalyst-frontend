"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { organizationQueryKeys } from "~/features/organization-oversight/services/organization-query-keys";
import type {
  DifferentOwnerDetails,
  OrganizationRegistrationDetails,
} from "~/features/organization-registration/schemas/organization-registration-schemas";
import {
  createOrganization,
  getLocalGovernmentAreas,
  getReferenceStates,
  inviteDifferentOwner,
  resendOwnerInvitation,
} from "~/features/organization-registration/services/organization-registration-service";
import type { StaffIdentity } from "~/features/staff-auth/types/staff-identity";

const referenceQueryKeys = {
  states: ["platform-reference", "states"] as const,
  localGovernmentAreas: (stateCode: string) =>
    [
      "platform-reference",
      "states",
      stateCode,
      "local-government-areas",
    ] as const,
};

/** Reference lists change rarely, so they are kept for the whole visit. */
const REFERENCE_STALE_TIME = Number.POSITIVE_INFINITY;

export function useReferenceStatesQuery(enabled: boolean) {
  return useQuery({
    queryKey: referenceQueryKeys.states,
    queryFn: getReferenceStates,
    staleTime: REFERENCE_STALE_TIME,
    enabled,
  });
}

export function useLocalGovernmentAreasQuery(stateCode: string) {
  return useQuery({
    queryKey: referenceQueryKeys.localGovernmentAreas(stateCode),
    queryFn: () => getLocalGovernmentAreas(stateCode),
    staleTime: REFERENCE_STALE_TIME,
    enabled: stateCode !== "",
  });
}

export function useCreateOrganizationMutation(staffIdentity: StaffIdentity) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (details: OrganizationRegistrationDetails) =>
      createOrganization(details),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: organizationQueryKeys.all(staffIdentity.staffAccountId),
      });
    },
  });
}

function useRefreshOrganizationDetail(staffIdentity: StaffIdentity) {
  const queryClient = useQueryClient();
  return (organizationId: string) =>
    queryClient.invalidateQueries({
      queryKey: organizationQueryKeys.detail(
        staffIdentity.staffAccountId,
        organizationId
      ),
    });
}

export function useResendOwnerInvitationMutation(staffIdentity: StaffIdentity) {
  const refreshDetail = useRefreshOrganizationDetail(staffIdentity);
  return useMutation({
    mutationFn: (organizationId: string) =>
      resendOwnerInvitation(organizationId),
    onSuccess: (_invitation, organizationId) => refreshDetail(organizationId),
  });
}

export function useInviteDifferentOwnerMutation(staffIdentity: StaffIdentity) {
  const refreshDetail = useRefreshOrganizationDetail(staffIdentity);
  return useMutation({
    mutationFn: ({
      organizationId,
      details,
    }: {
      organizationId: string;
      details: DifferentOwnerDetails;
    }) => inviteDifferentOwner(organizationId, details),
    onSuccess: (_invitation, variables) =>
      refreshDetail(variables.organizationId),
  });
}
