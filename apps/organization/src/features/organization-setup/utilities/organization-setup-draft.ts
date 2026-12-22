import type { z } from "zod";
import {
  STANDARD_DEPARTMENTS,
  STANDARD_ROLES,
  createNoAccess,
} from "~/features/organization-setup/config/organization-setup-options";
import type { OrganizationSetupStepIdentifier } from "~/features/organization-setup/config/organization-setup-steps";
import type {
  BranchValues,
  DepartmentValues,
  InsurerValues,
  OrganisationStepValues,
  PartnerValues,
  RegistrationNumberValues,
  RoleValues,
  ServiceValues,
  StaffMemberValues,
  WardValues,
} from "~/features/organization-setup/schemas/organization-setup-schemas";

/** Everything entered across the nine steps; kept in memory only. */
export type OrganizationSetupDraft = {
  organisation: OrganisationStepValues;
  branches: BranchValues[];
  departments: DepartmentValues[];
  wards: WardValues[];
  services: ServiceValues[];
  roles: RoleValues[];
  staff: StaffMemberValues[];
  registrationNumber: RegistrationNumberValues;
  insurers: InsurerValues[];
  partners: PartnerValues[];
  completedSteps: OrganizationSetupStepIdentifier[];
};

export function createIdentifier() {
  return globalThis.crypto.randomUUID();
}

export function createEmptyBranch(isMain: boolean): BranchValues {
  return {
    identifier: createIdentifier(),
    name: "",
    facilityType: "",
    licenceNumber: "",
    isMain,
    address: "",
    stateCode: "",
    city: "",
    email: "",
    phone: "",
    operatingDays: [],
    openingTime: "",
    closingTime: "",
  };
}

export function createEmptyWard(): WardValues {
  return {
    identifier: createIdentifier(),
    name: "",
    wardType: "",
    bedCount: "",
    layout: "OPEN",
  };
}

export function createEmptyService(): ServiceValues {
  return {
    identifier: createIdentifier(),
    name: "",
    departmentIdentifier: "",
    price: "",
  };
}

export function createEmptyStaffMember(): StaffMemberValues {
  return {
    identifier: createIdentifier(),
    title: "",
    firstName: "",
    lastName: "",
    email: "",
    departmentIdentifier: "",
    roleIdentifier: "",
    branchIdentifier: "",
  };
}

export function createEmptyInsurer(): InsurerValues {
  return {
    identifier: createIdentifier(),
    name: "",
    paymentArrangement: "",
    branchIdentifiers: [],
    contactName: "",
    email: "",
    phone: "",
  };
}

export function createEmptyPartner(): PartnerValues {
  return {
    identifier: createIdentifier(),
    name: "",
    partnerType: "",
    arrangement: "",
    servicesProvided: "",
    address: "",
    branchIdentifiers: [],
    contactName: "",
    email: "",
    phone: "",
  };
}

export function createCustomRole(
  name: string,
  description: string
): RoleValues {
  return {
    identifier: createIdentifier(),
    name,
    description,
    isStandard: false,
    access: createNoAccess(),
  };
}

function createStandardDepartments(): DepartmentValues[] {
  return STANDARD_DEPARTMENTS.map((department) => ({
    identifier: department.identifier,
    name: department.name,
    description: department.description,
    isStandard: true,
    selected: false,
    delivery: "",
    branchIdentifiers: [],
  }));
}

function createStandardRoles(): RoleValues[] {
  return STANDARD_ROLES.map((role) => ({
    identifier: role.identifier,
    name: role.name,
    description: "",
    isStandard: true,
    access: { ...role.access },
  }));
}

/** A setup with every field blank. */
export function createEmptyDraft(): OrganizationSetupDraft {
  return {
    organisation: {
      legalName: "",
      tradingName: "",
      facilityType: "",
      cacNumber: "",
      facilityLicenceNumber: "",
      email: "",
      phone: "",
      address: "",
      stateCode: "",
      localGovernmentArea: "",
      ownerFirstName: "",
      ownerLastName: "",
      ownerEmail: "",
      ownerPhone: "",
      operatingDays: [],
      openingTime: "",
      closingTime: "",
    },
    branches: [createEmptyBranch(true)],
    departments: createStandardDepartments(),
    wards: [createEmptyWard()],
    services: [createEmptyService()],
    roles: createStandardRoles(),
    staff: [createEmptyStaffMember()],
    registrationNumber: {
      organizationPrefix: "",
      branchPrefix: "",
      numberLength: "",
      separator: "",
      nextNumber: "",
    },
    insurers: [createEmptyInsurer()],
    partners: [createEmptyPartner()],
    completedSteps: [],
  };
}

/** The organisation details Okrena Health captured when it registered it. */
export type RegisteredOrganisation = {
  legalName: string;
  tradingName: string;
  type: string | null;
  cacNumber: string | null;
  facilityLicenceNo: string | null;
  email: string | null;
  phone: string | null;
  addressLine: string | null;
  stateCode: string | null;
  lga: string | null;
};

/** A branch as registration created it, from `GET /v1/organization/branches`. */
export type RegisteredBranch = {
  id: string;
  name: string;
  type: string | null;
  addressLine: string | null;
  city: string | null;
  stateCode: string | null;
  email: string | null;
  phone: string | null;
  openingHours: {
    alwaysOpen: boolean;
    days: { weekday: number; opens: string; closes: string }[];
  } | null;
};

/** The signed-in owner, who accepted the invitation Okrena Health sent. */
export type RegisteredOwner = {
  firstName: string;
  lastName: string;
  email: string | null;
  phone?: string | null;
};

/** 1 Monday .. 7 Sunday, as the opening-hours contract numbers them. */
const WEEKDAY_NAMES = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

/**
 * Opening hours as the Branches step shows them: a set of days with one
 * opening and closing time. The step cannot show a different time per day,
 * so it takes the first day's times; the owner adjusts them if they differ.
 */
function toOperatingHours(openingHours: RegisteredBranch["openingHours"]) {
  if (!openingHours || openingHours.alwaysOpen) {
    return { operatingDays: [], openingTime: "", closingTime: "" };
  }
  const [firstDay] = openingHours.days;
  return {
    operatingDays: openingHours.days
      .map((day) => WEEKDAY_NAMES[day.weekday - 1])
      .filter((day): day is string => day !== undefined),
    openingTime: firstDay?.opens ?? "",
    closingTime: firstDay?.closes ?? "",
  };
}

/**
 * The Branches step opening with the branches registration created. The main
 * branch is the one registration made first. A branch carries no licence
 * number, so that field stays blank for the owner to fill in.
 */
function toRegisteredBranches(branches: readonly RegisteredBranch[]) {
  return branches.map((branch, branchIndex) => ({
    identifier: branch.id,
    name: branch.name,
    facilityType: branch.type ?? "",
    licenceNumber: "",
    isMain: branchIndex === 0,
    address: branch.addressLine ?? "",
    stateCode: branch.stateCode ?? "",
    city: branch.city ?? "",
    email: branch.email ?? "",
    phone: branch.phone ?? "",
    ...toOperatingHours(branch.openingHours),
  }));
}

/**
 * A setup that opens with what registration already captured, so the owner
 * reviews those details instead of typing them again.
 */
export function createRegisteredDraft(
  organisation: RegisteredOrganisation,
  owner: RegisteredOwner,
  branches: readonly RegisteredBranch[] = []
): OrganizationSetupDraft {
  const draft = createEmptyDraft();
  return {
    ...draft,
    organisation: {
      ...draft.organisation,
      legalName: organisation.legalName,
      tradingName: organisation.tradingName,
      facilityType: organisation.type ?? "",
      cacNumber: organisation.cacNumber ?? "",
      facilityLicenceNumber: organisation.facilityLicenceNo ?? "",
      email: organisation.email ?? "",
      phone: organisation.phone ?? "",
      address: organisation.addressLine ?? "",
      stateCode: organisation.stateCode ?? "",
      localGovernmentArea: organisation.lga ?? "",
      ownerFirstName: owner.firstName,
      ownerLastName: owner.lastName,
      ownerEmail: owner.email ?? "",
      ownerPhone: owner.phone ?? "",
    },
    branches:
      branches.length > 0 ? toRegisteredBranches(branches) : draft.branches,
  };
}

const WEEKDAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

/**
 * The made-up "St. Samples" organisation from the Figma design, so the
 * filled-in screens can be seen without typing. No real people or records.
 */
export function createSampleDraft(): OrganizationSetupDraft {
  const draft = createEmptyDraft();
  const mainBranch = "sample-branch-main";
  const secondBranch = "sample-branch-ikeja";
  const selected = new Map([
    ["general-consultation", "IN_HOUSE"],
    ["laboratory", "EXTERNAL"],
    ["nursing-and-triage", "IN_HOUSE"],
    ["pharmacy", "HYBRID"],
    ["dental", "IN_HOUSE"],
  ]);
  const contact = {
    email: "info@stsamples.example",
    phone: "08012345678",
  };

  return {
    ...draft,
    organisation: {
      legalName: "St. Samples Private Hospital Limited",
      tradingName: "St. Samples Hospital",
      facilityType: "HOSPITAL",
      cacNumber: "RC1234567",
      facilityLicenceNumber: "PH-123456",
      ...contact,
      address: "No. 1 Sample Street",
      stateCode: "LA",
      localGovernmentArea: "",
      ownerFirstName: "Jane",
      ownerLastName: "Doe",
      ownerEmail: "jane.doe@stsamples.example",
      ownerPhone: "08012345679",
      operatingDays: [...WEEKDAYS, "SATURDAY"],
      openingTime: "08:00",
      closingTime: "20:00",
    },
    branches: [
      {
        identifier: mainBranch,
        name: "St. Samples Hospital, Mushin",
        facilityType: "HOSPITAL",
        licenceNumber: "PH-123456",
        isMain: true,
        address: "No. 1 Sample Street",
        stateCode: "LA",
        city: "Mushin",
        ...contact,
        operatingDays: [...WEEKDAYS, "SATURDAY"],
        openingTime: "08:00",
        closingTime: "20:00",
      },
      {
        identifier: secondBranch,
        name: "St. Samples Specialist Clinic, Ikeja",
        facilityType: "SPECIALIST_CLINIC",
        licenceNumber: "PH-123457",
        isMain: false,
        address: "No. 2 Sample Avenue",
        stateCode: "LA",
        city: "Ikeja",
        email: "ikeja@stsamples.example",
        phone: "08012345680",
        operatingDays: WEEKDAYS,
        openingTime: "09:00",
        closingTime: "17:00",
      },
    ],
    departments: draft.departments.map((department) => ({
      ...department,
      selected: selected.has(department.identifier),
      delivery: selected.get(department.identifier) ?? "",
      branchIdentifiers: selected.has(department.identifier)
        ? [mainBranch, secondBranch]
        : [],
    })),
    wards: [
      {
        identifier: "sample-ward-a",
        name: "Ward A",
        wardType: "GENERAL",
        bedCount: "8",
        layout: "OPEN",
      },
    ],
    services: [
      ["Follow-up consultation", "general-consultation", "8000"],
      ["General consultation", "general-consultation", "15000"],
      ["Full blood count", "laboratory", "8000"],
      ["Vital signs assessment", "nursing-and-triage", "2000"],
      ["Malaria parasite test", "laboratory", "6000"],
    ].map(([name, departmentIdentifier, price]) => ({
      identifier: createIdentifier(),
      name,
      departmentIdentifier,
      price,
    })),
    staff: [
      ["MRS", "Jane", "Doe", "nursing-and-triage", "front-desk"],
      ["MRS", "Hinata", "Funmilayo", "nursing-and-triage", "nurse"],
      ["DOCTOR", "Abolanle", "Uzumaki", "general-consultation", "doctor"],
      ["DOCTOR", "Samson", "Luffy", "dental", "doctor"],
    ].map(
      ([title, firstName, lastName, departmentIdentifier, roleIdentifier]) => ({
        identifier: createIdentifier(),
        title,
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}@stsamples.example`,
        departmentIdentifier,
        roleIdentifier,
        branchIdentifier: mainBranch,
      })
    ),
    registrationNumber: {
      organizationPrefix: "SH",
      branchPrefix: "LG",
      numberLength: "8",
      separator: "/",
      nextNumber: "123",
    },
    insurers: [
      {
        identifier: createIdentifier(),
        name: "Hygeia HMO",
        paymentArrangement: "FEE_FOR_SERVICE",
        branchIdentifiers: [mainBranch, secondBranch],
        contactName: "Jane Doe",
        email: "jane@hygeia.example",
        phone: "08123456789",
      },
      {
        identifier: createIdentifier(),
        name: "Reliance HMO",
        paymentArrangement: "CAPITATION",
        branchIdentifiers: [mainBranch],
        contactName: "Jacklyn Ken",
        email: "jacklyn@reliance.example",
        phone: "08023000678",
      },
    ],
    partners: [
      {
        identifier: createIdentifier(),
        name: "McCyn Diagnostics",
        partnerType: "LABORATORY",
        arrangement: "WE_REFER",
        servicesProvided: "CT scans, MRI and physiotherapy",
        address: "No. 2 Sample Close",
        branchIdentifiers: [mainBranch, secondBranch],
        contactName: "Jane Doe",
        email: "jane@mccyn.example",
        phone: "08123456789",
      },
    ],
  };
}

/** Schema errors as messages keyed by their path, such as `branches.0.name`. */
export function collectFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.map(String).join(".");
    fieldErrors[path] ??= issue.message;
  }
  return fieldErrors;
}

/** The identifier of the control for a field path, such as `setup-branches-0-name`. */
export function fieldIdentifier(path: string) {
  return `setup-${path.replaceAll(".", "-")}`;
}

/** An example of the numbers the chosen format produces, such as SH/LG/00000123. */
export function describeRegistrationNumber(
  values: RegistrationNumberValues
): string {
  const length = Number(values.numberLength) || 6;
  const number = String(Number(values.nextNumber) || 1).padStart(
    Math.min(length, 12),
    "0"
  );
  return [
    values.organizationPrefix.toUpperCase(),
    values.branchPrefix.toUpperCase(),
    number,
  ]
    .filter(Boolean)
    .join(values.separator);
}
