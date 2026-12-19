import { z } from "zod";
import {
  documentTypeSchema,
  organizationTypeSchema,
} from "~/shared/organization/schemas/organization-values-schema";

export const organizationTypeReferenceSchema = z.object({
  type: organizationTypeSchema,
  required: z.array(documentTypeSchema),
  optional: z.array(documentTypeSchema),
});

/** `GET /v1/reference/organization-types` */
export const organizationTypesResponseSchema = z.object({
  data: z.array(organizationTypeReferenceSchema),
});

/** `GET /v1/reference/states` */
export const nigerianStatesResponseSchema = z.object({
  data: z.array(z.object({ code: z.string(), name: z.string() })),
});

export type PlatformOrganizationTypeReference = z.infer<
  typeof organizationTypeReferenceSchema
>;
export type PlatformNigerianState = z.infer<
  typeof nigerianStatesResponseSchema
>["data"][number];
