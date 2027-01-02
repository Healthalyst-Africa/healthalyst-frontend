import { z } from "zod";
import { getPlatformHttpClient } from "@okrenahealth/platform-api/http-client";
import { toPlatformApiError } from "@okrenahealth/platform-api/api-error";
import type { OrganizationSetupStepIdentifier } from "~/features/organization-setup/config/organization-setup-steps";

const SETUP_PROGRESS_ENDPOINT = "/v1/organization/setup";

export const apiSetupStepIdSchema = z.enum([
  "ORGANIZATION",
  "BRANCHES",
  "DEPARTMENTS",
  "WARDS",
  "SERVICES",
  "ROLES",
  "STAFF",
  "PATIENT_NUMBERS",
  "PARTNERS",
]);

export const setupStepStatusSchema = z.enum(["NOT_STARTED", "DONE", "SKIPPED"]);

const setupStepProgressSchema = z.object({
  id: apiSetupStepIdSchema,
  status: setupStepStatusSchema,
  skippable: z.boolean(),
  updatedBy: z.string().nullable().optional(),
  updatedAt: z.string().nullable().optional(),
});

const setupCountsSchema = z.object({
  branches: z.number(),
  branchesWithoutHours: z.number(),
  departments: z.number(),
  wards: z.number().optional(),
  members: z.number(),
  pendingInvitations: z.number(),
  partners: z.number(),
});

const setupProgressSchema = z.object({
  steps: z.array(setupStepProgressSchema),
  counts: setupCountsSchema,
  next: z.string().nullable(),
  done: z.number(),
  total: z.number(),
  skipped: z.number(),
  completedAt: z.string().nullable(),
});

export type SetupProgress = z.infer<typeof setupProgressSchema>;
export type SetupStepStatus = z.infer<typeof setupStepStatusSchema>;
export type ApiSetupStepId = z.infer<typeof apiSetupStepIdSchema>;

const API_STEP_TO_FRONTEND: Record<
  ApiSetupStepId,
  OrganizationSetupStepIdentifier
> = {
  ORGANIZATION: "organisation",
  BRANCHES: "branches",
  DEPARTMENTS: "departments",
  WARDS: "wards",
  SERVICES: "services",
  ROLES: "roles",
  STAFF: "staff",
  PATIENT_NUMBERS: "registration-number",
  PARTNERS: "partners",
};

export const FRONTEND_STEP_TO_API: Record<
  OrganizationSetupStepIdentifier,
  ApiSetupStepId
> = {
  organisation: "ORGANIZATION",
  branches: "BRANCHES",
  departments: "DEPARTMENTS",
  wards: "WARDS",
  services: "SERVICES",
  roles: "ROLES",
  staff: "STAFF",
  "registration-number": "PATIENT_NUMBERS",
  partners: "PARTNERS",
};

/** Map API step statuses to the frontend completed-step identifier list. */
export function completedFrontendSteps(
  setupProgress: SetupProgress
): OrganizationSetupStepIdentifier[] {
  return setupProgress.steps
    .filter((step) => step.status === "DONE" || step.status === "SKIPPED")
    .map((step) => API_STEP_TO_FRONTEND[step.id]);
}

const UNEXPECTED_SETUP_RESPONSE =
  "We received an unexpected setup progress response. Contact Okrena Health for help.";

/** `GET /v1/organization/setup`: wizard progress for all nine steps. */
export async function getSetupProgress(): Promise<SetupProgress> {
  try {
    const response = await getPlatformHttpClient().get<unknown>(
      SETUP_PROGRESS_ENDPOINT
    );
    const progress = setupProgressSchema.safeParse(response.data);
    if (!progress.success) throw new Error(UNEXPECTED_SETUP_RESPONSE);
    return progress.data;
  } catch (error) {
    throw toPlatformApiError(error, "We could not load your setup progress.");
  }
}

/** `PUT /v1/organization/setup/{step}`: mark a step done, skipped, or not started. */
export async function markSetupStep(
  step: OrganizationSetupStepIdentifier,
  status: SetupStepStatus
): Promise<SetupProgress> {
  const apiStepId = FRONTEND_STEP_TO_API[step];
  try {
    const response = await getPlatformHttpClient().put<unknown>(
      `${SETUP_PROGRESS_ENDPOINT}/${apiStepId}`,
      { status }
    );
    const progress = setupProgressSchema.safeParse(response.data);
    if (!progress.success) throw new Error(UNEXPECTED_SETUP_RESPONSE);
    return progress.data;
  } catch (error) {
    throw toPlatformApiError(
      error,
      "We could not save your progress. Try again."
    );
  }
}
