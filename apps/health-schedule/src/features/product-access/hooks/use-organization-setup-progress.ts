"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getOrganizationSetupProgress,
  ORGANIZATION_SETUP_PROGRESS_QUERY_KEY,
} from "~/features/product-access/services/organization-setup-progress-service";

/**
 * Whether the organisation has finished the hub's setup wizard. Asked once
 * the organisation is approved, to decide between the welcome page and the
 * workspace. It is not retried: a failure opens the workspace rather than
 * locking an approved organisation out of its own product.
 */
export function useOrganizationSetupProgressQuery({
  organizationId,
}: {
  organizationId: string;
}) {
  return useQuery({
    queryKey: [ORGANIZATION_SETUP_PROGRESS_QUERY_KEY, organizationId],
    queryFn: getOrganizationSetupProgress,
    enabled: organizationId !== "",
    retry: false,
  });
}
