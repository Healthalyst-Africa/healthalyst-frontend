import type { PlatformSession } from "@okrenahealth/platform-api/authentication-service";
import type { z } from "zod";
import type { organizationApplicationSchema } from "~/features/organization-application/schemas/organization-application-schema";

/**
 * Sample data for the development-only onboarding preview at
 * `/onboarding/preview`, so the screens can be worked on without signing in.
 * Temporary: remove with the preview route once sign-in works locally.
 */
const PREVIEW_ORGANIZATION_ID = "00000000-0000-4000-8000-000000000001";

export const ONBOARDING_PREVIEW_SESSION: PlatformSession = {
  activeContext: {
    realm: "TENANT",
    organizationId: PREVIEW_ORGANIZATION_ID,
    organizationStatus: "DRAFT",
  },
  user: {
    id: "00000000-0000-4000-8000-000000000002",
    firstName: "Preview",
    lastName: "Owner",
    email: "owner@example.com",
    emailVerifiedAt: "2026-12-19T09:30:00.000Z",
    phone: null,
    phoneVerifiedAt: null,
    mfa: { totp: false },
  },
  memberships: [
    {
      membershipId: "00000000-0000-4000-8000-000000000003",
      organization: {
        id: PREVIEW_ORGANIZATION_ID,
        name: "Sample Hospital",
        status: "DRAFT",
        type: "HOSPITAL",
      },
      roles: ["OWNER"],
      products: [],
    },
  ],
  platformRoles: [],
};

export const ONBOARDING_PREVIEW_APPLICATION: z.infer<
  typeof organizationApplicationSchema
> = {
  id: PREVIEW_ORGANIZATION_ID,
  status: "DRAFT",
  version: 1,
  canEdit: true,
  canSubmit: false,
  profile: {
    legalName: "Sample Hospital Limited",
    tradingName: "Sample Hospital",
    type: "HOSPITAL",
    email: "owner@example.com",
    phone: null,
    addressLine: null,
    city: null,
    stateCode: "LA",
    lga: null,
    cacNumber: "RC 1234567",
    facilityLicenceNo: null,
  },
  checklist: {
    profileComplete: false,
    emailVerified: true,
    phoneVerified: false,
    mfaEnrolled: false,
    documentsComplete: false,
  },
  requiredDocuments: [
    { type: "CAC_CERTIFICATE", required: true, satisfied: false },
    { type: "FACILITY_LICENCE", required: true, satisfied: false },
    { type: "PROOF_OF_ADDRESS", required: false, satisfied: false },
  ],
  documents: [],
  messages: [],
  submittedAt: null,
  products: [
    { code: "HEALTHSCHEDULE", name: "HealthSchedule", status: "REQUESTED" },
  ],
};
