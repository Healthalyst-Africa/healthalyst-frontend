import { ownerInvitationSchema } from "~/features/organization-registration/schemas/organization-registration-schemas";
import { z as schemaLibrary } from "zod";

export const organizationStatusSchema = schemaLibrary.enum([
  "DRAFT",
  "PENDING_VERIFICATION",
  "UNDER_REVIEW",
  "CHANGES_REQUESTED",
  "ACTIVE",
  "SUSPENDED",
  "REJECTED",
  "DEACTIVATED",
]);

export const organizationTypeSchema = schemaLibrary.enum([
  "CLINIC",
  "HOSPITAL",
  "SPECIALIST_CLINIC",
  "DIAGNOSTIC_CENTRE",
  "LABORATORY",
  "IMAGING_CENTRE",
  "PHARMACY",
  "MULTI_BRANCH_GROUP",
]);

export const organizationApplicationSchema = schemaLibrary.object({
  id: schemaLibrary.uuid(),
  legalName: schemaLibrary.string(),
  displayName: schemaLibrary.string(),
  type: organizationTypeSchema.nullable(),
  stateCode: schemaLibrary.string().nullable(),
  status: organizationStatusSchema,
  submittedAt: schemaLibrary.iso.datetime().nullable(),
  reviewerId: schemaLibrary.uuid().nullable(),
  createdAt: schemaLibrary.iso.datetime(),
});

export const organizationListResponseSchema = schemaLibrary.object({
  data: schemaLibrary.array(organizationApplicationSchema),
  page: schemaLibrary.object({
    nextCursor: schemaLibrary.string().nullable(),
    hasMore: schemaLibrary.boolean(),
  }),
});

export const organizationDocumentSchema = schemaLibrary.object({
  id: schemaLibrary.uuid(),
  type: schemaLibrary.enum([
    "CAC_CERTIFICATE",
    "FACILITY_LICENCE",
    "MEDICAL_DIRECTOR_LICENCE",
    "MLSCN_LICENCE",
    "PCN_PREMISES_LICENCE",
    "NHIA_ACCREDITATION",
    "PROOF_OF_ADDRESS",
    "OTHER",
  ]),
  fileName: schemaLibrary.string(),
  contentType: schemaLibrary.string(),
  sizeBytes: schemaLibrary.number().int(),
  status: schemaLibrary.enum([
    "UPLOADING",
    "SCANNING",
    "CLEAN",
    "INFECTED",
    "ACCEPTED",
    "REJECTED",
  ]),
  expiresOn: schemaLibrary.iso.date().nullable(),
  createdAt: schemaLibrary.iso.datetime(),
});

export const organizationMemberSchema = schemaLibrary.object({
  userId: schemaLibrary.uuid(),
  name: schemaLibrary.string(),
  /** Role codes, such as "owner". */
  roles: schemaLibrary.array(schemaLibrary.string()),
  status: schemaLibrary.enum(["INVITED", "ACTIVE", "SUSPENDED", "REVOKED"]),
});

export const ownerAssignmentSchema = schemaLibrary.object({
  organizationId: schemaLibrary.uuid(),
  userId: schemaLibrary.uuid(),
  owners: schemaLibrary.array(
    schemaLibrary.object({
      userId: schemaLibrary.uuid(),
      name: schemaLibrary.string(),
    })
  ),
});

export const organizationDetailSchema = organizationApplicationSchema.extend({
  version: schemaLibrary.number().int().positive(),
  profile: schemaLibrary.record(
    schemaLibrary.string(),
    schemaLibrary.unknown()
  ),
  products: schemaLibrary.array(
    schemaLibrary.object({
      code: schemaLibrary.string(),
      status: schemaLibrary.string(),
    })
  ),
  documents: schemaLibrary.array(organizationDocumentSchema),
  members: schemaLibrary.array(organizationMemberSchema),
  history: schemaLibrary.array(
    schemaLibrary.object({
      fromStatus: organizationStatusSchema.nullable(),
      toStatus: organizationStatusSchema,
      actorId: schemaLibrary.uuid(),
      reasonCode: schemaLibrary.string().nullable(),
      message: schemaLibrary.string().nullable(),
      internalNote: schemaLibrary.string().nullable(),
      createdAt: schemaLibrary.iso.datetime(),
    })
  ),
  possibleDuplicates: schemaLibrary.array(
    schemaLibrary.object({
      id: schemaLibrary.uuid(),
      legalName: schemaLibrary.string(),
      status: organizationStatusSchema,
      matchedOn: schemaLibrary.array(schemaLibrary.string()),
    })
  ),
  /** Organisations Okrena Health registered: the newest owner's invitation. */
  ownerInvitation: ownerInvitationSchema.nullable().optional(),
});

export const organizationStatusChangeSchema = schemaLibrary.object({
  id: schemaLibrary.uuid(),
  status: organizationStatusSchema,
  version: schemaLibrary.number().int(),
});

export const documentViewAddressSchema = schemaLibrary.object({
  url: schemaLibrary.url(),
  expiresIn: schemaLibrary.number().int().positive(),
});
