import { z as schemaLibrary } from "zod";
import {
  CAC_NUMBER_PATTERN,
  INTERNATIONAL_PHONE_PATTERN,
  ORGANIZATION_REGISTRATION_LIMITS,
  REGISTRATION_ORGANIZATION_TYPES,
  REGISTRATION_PRODUCT_CODES,
} from "~/features/organization-registration/config/organization-registration";
import { toInternationalPhoneNumber } from "~/features/organization-registration/utilities/international-phone-number";

const limits = ORGANIZATION_REGISTRATION_LIMITS;

function requiredText(label: string, maximumLength: number) {
  return schemaLibrary
    .string()
    .trim()
    .min(1, `Enter the ${label}.`)
    .max(maximumLength, `Use ${maximumLength} characters or fewer.`);
}

function optionalText(maximumLength: number) {
  return schemaLibrary
    .string()
    .trim()
    .max(maximumLength, `Use ${maximumLength} characters or fewer.`)
    .transform((value) => value || undefined);
}

function emailAddress(label: string) {
  return schemaLibrary
    .string()
    .trim()
    .min(1, `Enter the ${label}.`)
    .max(limits.emailAddress, "Use 254 characters or fewer.")
    .pipe(schemaLibrary.email("Enter an email address like name@example.com."));
}

/** An email address the staff member may leave out, as a branch's may be. */
const optionalEmailAddress = schemaLibrary
  .string()
  .trim()
  .max(limits.emailAddress, "Use 254 characters or fewer.")
  .refine(
    (value) => value === "" || schemaLibrary.email().safeParse(value).success,
    "Enter an email address like name@example.com."
  )
  .transform((value) => value || undefined);

const requiredPhoneNumber = schemaLibrary
  .string()
  .trim()
  .min(1, "Enter the phone number.")
  .transform(toInternationalPhoneNumber)
  .pipe(
    schemaLibrary
      .string()
      .regex(
        INTERNATIONAL_PHONE_PATTERN,
        "Enter a phone number like 0803 123 4567 or +234 803 123 4567."
      )
  );

const optionalPhoneNumber = schemaLibrary
  .string()
  .trim()
  .transform((value) => (value ? toInternationalPhoneNumber(value) : ""))
  .pipe(
    schemaLibrary.union([
      schemaLibrary.literal(""),
      schemaLibrary
        .string()
        .regex(
          INTERNATIONAL_PHONE_PATTERN,
          "Enter a phone number like 0803 123 4567 or +234 803 123 4567."
        ),
    ])
  )
  .transform((value) => value || undefined);

/**
 * A branch as the Branches step captures it. Only the name is required: the
 * rest is what the staff member happened to know. The facility licence number
 * is not here because a branch does not carry one.
 */
const registrationBranchSchema = schemaLibrary.object({
  name: requiredText("branch name", limits.organizationName),
  type: schemaLibrary.enum(REGISTRATION_ORGANIZATION_TYPES).optional(),
  addressLine: optionalText(limits.addressLine),
  stateCode: optionalText(limits.city),
  lga: optionalText(limits.localGovernmentArea),
  email: optionalEmailAddress,
  phone: optionalPhoneNumber,
});

/** What a staff member enters to register an organisation. */
export const organizationRegistrationFormSchema = schemaLibrary.object({
  legalName: requiredText("registered name", limits.organizationName),
  tradingName: optionalText(limits.organizationName),
  type: schemaLibrary.enum(REGISTRATION_ORGANIZATION_TYPES, {
    error: "Choose the type of facility.",
  }),
  cacNumber: schemaLibrary
    .string()
    .trim()
    .refine(
      (value) => value === "" || CAC_NUMBER_PATTERN.test(value),
      "Enter the CAC number like RC1234567."
    )
    .transform((value) => value || undefined),
  facilityLicenceNo: optionalText(limits.facilityLicenceNumber),
  email: emailAddress("organisation's email address"),
  phone: requiredPhoneNumber,
  addressLine: requiredText("facility address", limits.addressLine),
  city: optionalText(limits.city),
  stateCode: schemaLibrary.string().min(1, "Choose the state."),
  lga: optionalText(limits.localGovernmentArea),
  /**
   * The Branches step. Left out, the API creates one "Head office" branch at
   * the organisation's address; sent, these replace it.
   */
  branches: schemaLibrary
    .array(registrationBranchSchema)
    .max(limits.branchesMaximum, "Add up to 50 branches.")
    .refine(
      (branches) =>
        new Set(branches.map((branch) => branch.name.toLowerCase())).size ===
        branches.length,
      "Give each branch a different name."
    )
    .optional(),
  products: schemaLibrary
    .array(schemaLibrary.enum(REGISTRATION_PRODUCT_CODES))
    .min(limits.productsMinimum, "Choose at least one product.")
    .max(limits.productsMaximum, "Choose up to three products."),
  ownerFirstName: requiredText("owner's first name", limits.ownerNamePart),
  ownerLastName: requiredText("owner's last name", limits.ownerNamePart),
  ownerEmail: emailAddress("owner's email address"),
  ownerPhone: optionalPhoneNumber,
  checklist: schemaLibrary
    .object({
      cacVerified: schemaLibrary.boolean(),
      facilityLicenceVerified: schemaLibrary.boolean(),
      addressPlausible: schemaLibrary.boolean(),
      duplicateChecked: schemaLibrary.boolean(),
    })
    .refine(
      (checklist) => Object.values(checklist).every(Boolean),
      "Confirm every check before registering the organisation."
    )
    .transform(() => ({
      cacVerified: true as const,
      facilityLicenceVerified: true as const,
      addressPlausible: true as const,
      duplicateChecked: true as const,
    })),
  note: optionalText(limits.noteMaximumLength),
});

export type OrganizationRegistrationFormValues = schemaLibrary.input<
  typeof organizationRegistrationFormSchema
>;
export type OrganizationRegistrationDetails = schemaLibrary.output<
  typeof organizationRegistrationFormSchema
>;

/** `POST /v1/admin/organizations` body (`CreateOrganizationBody`). */
export function toCreateOrganizationRequest(
  details: OrganizationRegistrationDetails
) {
  return {
    organization: {
      legalName: details.legalName,
      ...(details.tradingName ? { tradingName: details.tradingName } : {}),
      type: details.type,
      email: details.email,
      phone: details.phone,
      addressLine: details.addressLine,
      city: details.city,
      stateCode: details.stateCode,
      ...(details.lga ? { lga: details.lga } : {}),
      ...(details.cacNumber ? { cacNumber: details.cacNumber } : {}),
      ...(details.facilityLicenceNo
        ? { facilityLicenceNo: details.facilityLicenceNo }
        : {}),
    },
    ...(details.branches && details.branches.length > 0
      ? { branches: details.branches }
      : {}),
    products: details.products,
    owner: {
      firstName: details.ownerFirstName,
      lastName: details.ownerLastName,
      email: details.ownerEmail,
      ...(details.ownerPhone ? { phone: details.ownerPhone } : {}),
    },
    checklist: details.checklist,
    ...(details.note ? { note: details.note } : {}),
  };
}

export const ownerInvitationSchema = schemaLibrary.object({
  id: schemaLibrary.uuid(),
  firstName: schemaLibrary.string(),
  lastName: schemaLibrary.string(),
  email: schemaLibrary.string().nullable(),
  status: schemaLibrary.enum(["PENDING", "ACCEPTED", "REVOKED", "EXPIRED"]),
  expiresAt: schemaLibrary.iso.datetime(),
  sendCount: schemaLibrary.number().int(),
  createdAt: schemaLibrary.iso.datetime(),
});

/** `201` from `POST /v1/admin/organizations` (`CreatedOrganization`). */
export const createdOrganizationSchema = schemaLibrary.object({
  id: schemaLibrary.uuid(),
  status: schemaLibrary.string(),
  version: schemaLibrary.number().int(),
  branches: schemaLibrary.array(
    schemaLibrary.object({
      id: schemaLibrary.uuid(),
      name: schemaLibrary.string(),
    })
  ),
  ownerInvitation: ownerInvitationSchema,
});

export const statesResponseSchema = schemaLibrary.object({
  data: schemaLibrary.array(
    schemaLibrary.object({
      code: schemaLibrary.string(),
      name: schemaLibrary.string(),
    })
  ),
});

export const localGovernmentAreasResponseSchema = schemaLibrary.object({
  data: schemaLibrary.array(schemaLibrary.string()),
});

export type OwnerInvitation = schemaLibrary.infer<typeof ownerInvitationSchema>;
export type CreatedOrganization = schemaLibrary.infer<
  typeof createdOrganizationSchema
>;
export type ReferenceState = schemaLibrary.infer<
  typeof statesResponseSchema
>["data"][number];

/** Inviting a different owner: the pending invitation stops working. */
export const differentOwnerFormSchema = schemaLibrary.object({
  firstName: requiredText("first name", limits.ownerNamePart),
  lastName: requiredText("last name", limits.ownerNamePart),
  email: emailAddress("email address"),
  phone: optionalPhoneNumber,
  reason: schemaLibrary
    .string()
    .trim()
    .min(
      limits.reasonMinimumLength,
      `Say why in at least ${limits.reasonMinimumLength} characters.`
    )
    .max(
      limits.reasonMaximumLength,
      `Keep the reason to ${limits.reasonMaximumLength} characters or fewer.`
    ),
});

export type DifferentOwnerDetails = schemaLibrary.output<
  typeof differentOwnerFormSchema
>;
