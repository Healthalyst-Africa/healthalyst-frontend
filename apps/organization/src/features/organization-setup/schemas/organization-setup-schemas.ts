import { z } from "zod";
import {
  ACCESS_LEVELS,
  NIGERIAN_PHONE_PATTERN,
  ORGANIZATION_SETUP_LIMITS as LIMITS,
} from "~/features/organization-setup/config/organization-setup-options";

function requiredText(label: string, maximum: number) {
  return z
    .string()
    .trim()
    .min(1, { error: `Enter ${label}.` })
    .max(maximum, {
      error: `${capitalise(label)} must be ${maximum} characters or fewer.`,
    });
}

function requiredChoice(label: string) {
  return z.string().min(1, { error: `Choose ${label}.` });
}

function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const emailAddress = z
  .string()
  .trim()
  .min(1, { error: "Enter an email address." })
  .max(LIMITS.emailAddress)
  .pipe(z.email({ error: "Enter an email address like name@example.com." }));

const phoneNumber = z
  .string()
  .trim()
  .min(1, { error: "Enter a phone number." })
  .regex(NIGERIAN_PHONE_PATTERN, {
    error: "Enter a Nigerian phone number, like 08012345678.",
  });

const optionalPhoneNumber = z
  .string()
  .trim()
  .refine((value) => value === "" || NIGERIAN_PHONE_PATTERN.test(value), {
    error: "Enter a Nigerian phone number, like 08012345678.",
  });

const optionalEmailAddress = z
  .string()
  .trim()
  .refine((value) => value === "" || z.email().safeParse(value).success, {
    error: "Enter an email address like name@example.com.",
  });

const operatingHours = {
  operatingDays: z
    .array(z.string())
    .min(1, { error: "Choose at least one day it is open." }),
  openingTime: z.string().min(1, { error: "Enter the opening time." }),
  closingTime: z.string().min(1, { error: "Enter the closing time." }),
};

export const organisationStepSchema = z.object({
  legalName: requiredText("the registered organisation name", LIMITS.name),
  tradingName: z.string().trim().max(LIMITS.name),
  facilityType: requiredChoice("the type of facility"),
  cacNumber: requiredText("the CAC registration number", LIMITS.licenceNumber),
  facilityLicenceNumber: requiredText(
    "the facility licence number",
    LIMITS.licenceNumber
  ),
  email: emailAddress,
  phone: phoneNumber,
  address: requiredText("the facility address", LIMITS.address),
  stateCode: requiredChoice("the state"),
  localGovernmentArea: requiredChoice("the local government area"),
  ownerFirstName: requiredText("the owner's first name", LIMITS.name),
  ownerLastName: requiredText("the owner's last name", LIMITS.name),
  ownerEmail: emailAddress,
  ownerPhone: optionalPhoneNumber,
  ...operatingHours,
});

export const branchSchema = z.object({
  identifier: z.string(),
  name: requiredText("the branch name", LIMITS.name),
  facilityType: requiredChoice("the type of facility"),
  isMain: z.boolean(),
  address: requiredText("the branch address", LIMITS.address),
  licenceNumber: requiredText(
    "the facility licence number",
    LIMITS.licenceNumber
  ),
  stateCode: requiredChoice("the state"),
  city: requiredText("the town or city", LIMITS.city),
  email: emailAddress,
  phone: phoneNumber,
  ...operatingHours,
});

export const branchesStepSchema = z.object({
  branches: z
    .array(branchSchema)
    .min(1, { error: "Add at least one branch." })
    .refine(
      (branches) => branches.filter((branch) => branch.isMain).length === 1,
      { error: "Choose one branch as the main branch." }
    ),
});

export const departmentSchema = z
  .object({
    identifier: z.string(),
    name: requiredText("the department name", LIMITS.name),
    description: z.string().trim().max(LIMITS.description),
    isStandard: z.boolean(),
    selected: z.boolean(),
    delivery: z.string(),
    branchIdentifiers: z.array(z.string()),
  })
  .refine((department) => !department.selected || department.delivery !== "", {
    error: "Choose how this department is provided.",
    path: ["delivery"],
  });

export const departmentsStepSchema = z.object({
  departments: z
    .array(departmentSchema)
    .refine((departments) => departments.some((item) => item.selected), {
      error: "Choose at least one department.",
    }),
});

/** The "Add department" pop-up. */
export const newDepartmentSchema = z.object({
  name: requiredText("the department name", LIMITS.name),
  description: requiredText("a description", LIMITS.description),
  delivery: requiredChoice("how it is provided"),
  branchIdentifiers: z
    .array(z.string())
    .min(1, { error: "Choose at least one branch." }),
});

const wholeNumber = (label: string, minimum: number, maximum: number) =>
  z
    .string()
    .trim()
    .min(1, { error: `Enter ${label}.` })
    .regex(/^\d+$/, { error: `Enter ${label} as a whole number.` })
    .refine((value) => Number(value) >= minimum && Number(value) <= maximum, {
      error: `Enter ${label} from ${minimum} to ${maximum}.`,
    });

export const wardSchema = z.object({
  identifier: z.string(),
  name: requiredText("the ward name", LIMITS.name),
  wardType: requiredChoice("the ward type"),
  bedCount: wholeNumber("the number of beds", 1, LIMITS.maximumBeds),
  layout: requiredChoice("how beds are arranged"),
});

export const wardsStepSchema = z.object({ wards: z.array(wardSchema) });

export const serviceSchema = z.object({
  identifier: z.string(),
  name: requiredText("the service name", LIMITS.name),
  departmentIdentifier: requiredChoice("a department"),
  price: z
    .string()
    .trim()
    .min(1, { error: "Enter a price." })
    .regex(/^\d+(?:\.\d{1,2})?$/, {
      error: "Enter the price in naira, like 15000 or 2500.50.",
    })
    .refine((value) => Number(value) <= LIMITS.maximumPrice, {
      error: "Enter a price under ₦100,000,000.",
    }),
});

export const servicesStepSchema = z.object({
  services: z.array(serviceSchema),
});

const accessLevelValues = ACCESS_LEVELS.map((level) => level.value);

export const roleSchema = z.object({
  identifier: z.string(),
  name: requiredText("the role name", LIMITS.name),
  description: z.string().trim().max(LIMITS.description),
  isStandard: z.boolean(),
  access: z.record(z.string(), z.enum(accessLevelValues)),
});

export const rolesStepSchema = z.object({
  roles: z.array(roleSchema).min(1, { error: "Keep at least one role." }),
});

/** The "Add custom role" pop-up. */
export const newRoleSchema = z.object({
  name: requiredText("the role name", LIMITS.name),
  description: requiredText("a description", LIMITS.description),
});

export const staffMemberSchema = z.object({
  identifier: z.string(),
  title: requiredChoice("a title"),
  firstName: requiredText("their first name", LIMITS.name),
  lastName: requiredText("their last name", LIMITS.name),
  email: emailAddress,
  departmentIdentifier: requiredChoice("a department"),
  roleIdentifier: requiredChoice("a role"),
  branchIdentifier: requiredChoice("a branch"),
});

export const staffStepSchema = z.object({ staff: z.array(staffMemberSchema) });

export const registrationNumberStepSchema = z.object({
  organizationPrefix: z
    .string()
    .trim()
    .min(1, { error: "Enter the organisation prefix." })
    .max(LIMITS.prefix, {
      error: `Use ${LIMITS.prefix} letters or fewer.`,
    })
    .regex(/^[A-Za-z]+$/, { error: "Use letters only." }),
  branchPrefix: z
    .string()
    .trim()
    .max(LIMITS.prefix, { error: `Use ${LIMITS.prefix} letters or fewer.` })
    .regex(/^[A-Za-z]*$/, { error: "Use letters only." }),
  numberLength: wholeNumber(
    "the number length",
    LIMITS.minimumNumberLength,
    LIMITS.maximumNumberLength
  ),
  separator: z
    .string()
    .max(LIMITS.separator, { error: "Use one character." })
    .regex(/^[/\-.]?$/, { error: "Use a slash, a dash or a full stop." }),
  nextNumber: z
    .string()
    .trim()
    .regex(/^\d*$/, { error: "Enter the next number as a whole number." }),
});

export const insurerSchema = z.object({
  identifier: z.string(),
  name: requiredText("the HMO or insurance provider's name", LIMITS.name),
  paymentArrangement: requiredChoice("the payment arrangement"),
  branchIdentifiers: z
    .array(z.string())
    .min(1, { error: "Choose at least one branch." }),
  contactName: z.string().trim().max(LIMITS.name),
  email: optionalEmailAddress,
  phone: optionalPhoneNumber,
});

export const partnerSchema = z.object({
  identifier: z.string(),
  name: requiredText("the partner organisation's name", LIMITS.name),
  partnerType: requiredChoice("the partner type"),
  arrangement: requiredChoice("the partnership arrangement"),
  servicesProvided: requiredText(
    "the services they provide",
    LIMITS.description
  ),
  address: requiredText("the partner's address", LIMITS.address),
  branchIdentifiers: z
    .array(z.string())
    .min(1, { error: "Choose at least one branch." }),
  contactName: z.string().trim().max(LIMITS.name),
  email: optionalEmailAddress,
  phone: optionalPhoneNumber,
});

export const partnersStepSchema = z.object({
  insurers: z.array(insurerSchema),
  partners: z.array(partnerSchema),
});

export type OrganisationStepValues = z.input<typeof organisationStepSchema>;
export type BranchValues = z.input<typeof branchSchema>;
export type DepartmentValues = z.input<typeof departmentSchema>;
export type WardValues = z.input<typeof wardSchema>;
export type ServiceValues = z.input<typeof serviceSchema>;
export type RoleValues = z.input<typeof roleSchema>;
export type StaffMemberValues = z.input<typeof staffMemberSchema>;
export type RegistrationNumberValues = z.input<
  typeof registrationNumberStepSchema
>;
export type InsurerValues = z.input<typeof insurerSchema>;
export type PartnerValues = z.input<typeof partnerSchema>;
