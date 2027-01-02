"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getSetupProgress,
  markSetupStep,
} from "~/features/organization-setup/services/setup-progress-service";
import type { OrganizationSetupStepIdentifier } from "~/features/organization-setup/config/organization-setup-steps";
import type { SetupStepStatus } from "~/features/organization-setup/services/setup-progress-service";

export const SETUP_PROGRESS_QUERY_KEY = "organization-setup-progress";

export function useSetupProgressQuery({
  organizationId,
  userId,
}: {
  organizationId: string | null;
  userId: string;
}) {
  return useQuery({
    queryKey: [SETUP_PROGRESS_QUERY_KEY, userId, organizationId],
    queryFn: getSetupProgress,
    enabled: organizationId !== null,
    retry: false,
  });
}

export function useMarkSetupStepMutation({
  organizationId,
  userId,
}: {
  organizationId: string;
  userId: string;
}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      step,
      status,
    }: {
      step: OrganizationSetupStepIdentifier;
      status: SetupStepStatus;
    }) => markSetupStep(step, status),
    onSuccess: (progress) => {
      queryClient.setQueryData(
        [SETUP_PROGRESS_QUERY_KEY, userId, organizationId],
        progress
      );
    },
  });
}
