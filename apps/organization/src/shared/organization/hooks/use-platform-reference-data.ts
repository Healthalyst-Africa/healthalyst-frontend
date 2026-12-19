"use client";

import { useQuery } from "@tanstack/react-query";
import { PLATFORM_REFERENCE_CONFIGURATION } from "~/shared/organization/config/platform-reference";
import {
  getPlatformNigerianStates,
  getPlatformOrganizationTypes,
} from "~/shared/organization/services/platform-reference-service";

export function usePlatformOrganizationTypesQuery() {
  return useQuery({
    queryKey: [
      PLATFORM_REFERENCE_CONFIGURATION.queryNamespace,
      "organization-types",
    ],
    queryFn: getPlatformOrganizationTypes,
    staleTime:
      PLATFORM_REFERENCE_CONFIGURATION.organizationTypesStaleTimeMilliseconds,
    retry: false,
  });
}

export function usePlatformNigerianStatesQuery() {
  return useQuery({
    queryKey: [
      PLATFORM_REFERENCE_CONFIGURATION.queryNamespace,
      "nigerian-states",
    ],
    queryFn: getPlatformNigerianStates,
    staleTime: PLATFORM_REFERENCE_CONFIGURATION.statesStaleTimeMilliseconds,
    retry: false,
  });
}
