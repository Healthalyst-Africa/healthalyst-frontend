"use client";

import { Suspense, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrandLoader } from "@okrenahealth/ui/components/brand-loader";
import { BRAND_MARK_SOURCE } from "~/config/brand";
import { ORGANIZATION_APPLICATION_QUERY_KEY } from "~/features/organization-application/config/organization-application";
import { OrganizationOnboardingWorkspace } from "~/features/organization-application/components/organization-onboarding-workspace";
import {
  ONBOARDING_PREVIEW_APPLICATION,
  ONBOARDING_PREVIEW_SESSION,
} from "~/features/organization-application/preview/onboarding-preview-data";

/**
 * The real onboarding screens filled with sample data and no sign-in, for
 * design work. Development only; saving reaches the API and fails there.
 */
export default function OrganizationOnboardingPreviewPage() {
  // Its own cache, seeded with the sample application and never refetched,
  // so the app's sign-in handling cannot clear it.
  const [previewQueryClient] = useState(() => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { staleTime: Infinity, retry: false },
        mutations: { retry: false },
      },
    });
    queryClient.setQueryData(
      [
        ORGANIZATION_APPLICATION_QUERY_KEY,
        ONBOARDING_PREVIEW_SESSION.user.id,
        ONBOARDING_PREVIEW_SESSION.activeContext.organizationId,
      ],
      ONBOARDING_PREVIEW_APPLICATION
    );
    return queryClient;
  });

  return (
    <QueryClientProvider client={previewQueryClient}>
      <Suspense
        fallback={
          <BrandLoader
            markSource={BRAND_MARK_SOURCE}
            label="Opening the preview"
          />
        }
      >
        <OrganizationOnboardingWorkspace
          session={ONBOARDING_PREVIEW_SESSION}
          onSignedOut={() => undefined}
        />
      </Suspense>
    </QueryClientProvider>
  );
}
