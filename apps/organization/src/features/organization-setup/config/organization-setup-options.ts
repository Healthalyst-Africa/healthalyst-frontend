import {
  AllowedAccessIcon,
  LimitedAccessIcon,
  NoAccessIcon,
} from "@okrenahealth/icons";
import type { AccessLevel } from "@okrenahealth/ui/types/access-level";

/** Nigerian numbers, written locally (0803…) or internationally (+234803…). */
export const NIGERIAN_PHONE_PATTERN = /^(?:\+234|0)[789][01]\d{8}$/;

export const ORGANIZATION_SETUP_LIMITS = {
  name: 200,
  description: 500,
  emailAddress: 254,
  address: 300,
  city: 100,
  licenceNumber: 60,
  maximumBeds: 500,
  maximumPrice: 100_000_000,
  prefix: 6,
  separator: 1,
  minimumNumberLength: 3,
  maximumNumberLength: 12,
} as const;

export const WEEKDAY_OPTIONS = [
  { value: "MONDAY", label: "Monday" },
  { value: "TUESDAY", label: "Tuesday" },
  { value: "WEDNESDAY", label: "Wednesday" },
  { value: "THURSDAY", label: "Thursday" },
  { value: "FRIDAY", label: "Friday" },
  { value: "SATURDAY", label: "Saturday" },
  { value: "SUNDAY", label: "Sunday" },
] as const;

export const SERVICE_DELIVERY_OPTIONS = [
  { value: "IN_HOUSE", label: "In-house" },
  { value: "EXTERNAL", label: "External" },
  { value: "HYBRID", label: "In-house and external" },
] as const;

/** The departments offered to every organisation, from the Figma design. */
export const STANDARD_DEPARTMENTS = [
  {
    identifier: "general-consultation",
    name: "General consultation",
    description: "General practice and outpatient consultation",
  },
  {
    identifier: "laboratory",
    name: "Laboratory",
    description: "Blood tests and other diagnostic tests",
  },
  {
    identifier: "nursing-and-triage",
    name: "Nursing and triage",
    description: "Vital signs, first assessment and nursing care",
  },
  {
    identifier: "pharmacy",
    name: "Pharmacy and dispensary",
    description: "Dispensing medication and prescriptions",
  },
  {
    identifier: "imaging",
    name: "Imaging and radiology",
    description: "X-ray, ultrasound and other imaging",
  },
  {
    identifier: "maternity",
    name: "Maternity",
    description: "Antenatal, delivery and postnatal services",
  },
  {
    identifier: "dental",
    name: "Dental",
    description: "Dental examination and treatment",
  },
  {
    identifier: "physiotherapy",
    name: "Physiotherapy",
    description: "Rehabilitation and therapy",
  },
  {
    identifier: "specialist-clinic",
    name: "Specialist clinic",
    description: "Specialist consultation and care",
  },
  {
    identifier: "emergency",
    name: "Accident and emergency",
    description: "Urgent assessment and emergency care",
  },
] as const;

export const WARD_TYPE_OPTIONS = [
  { value: "GENERAL", label: "General ward" },
  { value: "PRIVATE", label: "Private ward" },
  { value: "MATERNITY", label: "Maternity ward" },
  { value: "CHILDREN", label: "Children's ward" },
  { value: "INTENSIVE_CARE", label: "Intensive care unit" },
  { value: "ISOLATION", label: "Isolation ward" },
] as const;

export const WARD_LAYOUT_OPTIONS = [
  {
    value: "OPEN",
    label: "Open ward",
    description: "Beds share one space without separate rooms.",
  },
  {
    value: "ROOMS",
    label: "Room-based ward",
    description: "Beds are in separate rooms within the ward.",
  },
] as const;

export const STAFF_TITLE_OPTIONS = [
  { value: "MR", label: "Mr" },
  { value: "MRS", label: "Mrs" },
  { value: "MS", label: "Ms" },
  { value: "MISS", label: "Miss" },
  { value: "DOCTOR", label: "Doctor" },
  { value: "PROFESSOR", label: "Professor" },
] as const;

export const HMO_PAYMENT_ARRANGEMENT_OPTIONS = [
  { value: "FEE_FOR_SERVICE", label: "Fee for service" },
  { value: "CAPITATION", label: "Capitation" },
] as const;

export const PARTNER_TYPE_OPTIONS = [
  { value: "LABORATORY", label: "Diagnostic laboratory" },
  { value: "IMAGING_CENTRE", label: "Imaging centre" },
  { value: "PHARMACY", label: "Pharmacy" },
  { value: "HOSPITAL", label: "Hospital" },
  { value: "SPECIALIST_CLINIC", label: "Specialist clinic" },
] as const;

export const PARTNERSHIP_ARRANGEMENT_OPTIONS = [
  { value: "WE_REFER", label: "We refer patients to them" },
  { value: "THEY_REFER", label: "They refer patients to us" },
  { value: "BOTH_WAYS", label: "Referrals both ways" },
] as const;

export const ACCESS_LEVELS = [
  {
    value: "ALLOW",
    label: "Allowed",
    icon: AllowedAccessIcon,
    tone: "positive",
  },
  {
    value: "LIMITED",
    label: "Limited",
    icon: LimitedAccessIcon,
    tone: "information",
  },
  { value: "NONE", label: "No access", icon: NoAccessIcon, tone: "neutral" },
] as const satisfies readonly AccessLevel[];

export type AccessLevelValue = (typeof ACCESS_LEVELS)[number]["value"];

export function isAccessLevelValue(value: string): value is AccessLevelValue {
  return ACCESS_LEVELS.some((level) => level.value === value);
}

export const PERMISSION_GROUPS = [
  {
    key: "patient-records",
    label: "Patient records",
    rows: [
      { key: "view-demographics", label: "View patient details" },
      { key: "edit-demographics", label: "Edit patient details" },
      { key: "search-patients", label: "Search patients" },
      { key: "view-history", label: "View patient history" },
    ],
  },
  {
    key: "visits",
    label: "Visits and queues",
    rows: [
      { key: "check-in", label: "Check patients in" },
      { key: "manage-queues", label: "Manage patient queues" },
      { key: "record-vital-signs", label: "Record vital signs" },
      { key: "record-diagnoses", label: "Record diagnoses" },
      { key: "prescribe", label: "Prescribe medication" },
      { key: "complete-visits", label: "Complete visits" },
    ],
  },
  {
    key: "referrals",
    label: "Referrals and external partners",
    rows: [
      { key: "view-referrals", label: "View referrals" },
      { key: "create-referrals", label: "Create referrals" },
      { key: "manage-partners", label: "Manage external partners" },
    ],
  },
  {
    key: "finance",
    label: "Finance",
    rows: [
      { key: "create-invoices", label: "Create invoices" },
      { key: "collect-payments", label: "Collect payments" },
      { key: "issue-receipts", label: "Issue receipts" },
      { key: "manage-prices", label: "Manage price lists" },
    ],
  },
  {
    key: "pharmacy",
    label: "Pharmacy and medication",
    rows: [
      { key: "view-prescriptions", label: "View prescriptions" },
      { key: "review-prescriptions", label: "Review prescriptions" },
      { key: "dispense", label: "Dispense medication" },
    ],
  },
  {
    key: "laboratory",
    label: "Laboratory and diagnostics",
    rows: [
      { key: "view-laboratory-requests", label: "View laboratory requests" },
      { key: "record-specimens", label: "Record specimen collection" },
      { key: "enter-results", label: "Enter test results" },
      { key: "release-results", label: "Approve and release results" },
    ],
  },
] as const;

type PermissionIdentifier =
  (typeof PERMISSION_GROUPS)[number]["rows"][number]["key"];

/** Every permission at one of three levels, given the allowed and limited. */
function describeAccess(
  allowed: readonly PermissionIdentifier[],
  limited: readonly PermissionIdentifier[] = []
): Record<string, AccessLevelValue> {
  const access: Record<string, AccessLevelValue> = {};
  for (const group of PERMISSION_GROUPS) {
    for (const permission of group.rows) {
      const identifier = permission.key;
      access[identifier] = allowed.includes(identifier)
        ? "ALLOW"
        : limited.includes(identifier)
          ? "LIMITED"
          : "NONE";
    }
  }
  return access;
}

/** The seven standard roles and what each may do, from the Figma design. */
export const STANDARD_ROLES = [
  {
    identifier: "organisation-administrator",
    name: "Organisation administrator",
    access: describeAccess(
      [
        "view-demographics",
        "edit-demographics",
        "search-patients",
        "view-history",
        "check-in",
        "manage-queues",
        "record-vital-signs",
        "view-referrals",
        "create-referrals",
        "manage-partners",
        "manage-prices",
      ],
      ["complete-visits"]
    ),
  },
  {
    identifier: "doctor",
    name: "Doctor",
    access: describeAccess(
      [
        "view-demographics",
        "search-patients",
        "view-history",
        "manage-queues",
        "record-vital-signs",
        "record-diagnoses",
        "prescribe",
        "complete-visits",
        "view-referrals",
        "create-referrals",
        "manage-prices",
        "view-prescriptions",
      ],
      [
        "edit-demographics",
        "review-prescriptions",
        "view-laboratory-requests",
        "record-specimens",
      ]
    ),
  },
  {
    identifier: "nurse",
    name: "Nurse",
    access: describeAccess(
      [
        "view-demographics",
        "edit-demographics",
        "search-patients",
        "view-history",
        "check-in",
        "manage-queues",
        "record-vital-signs",
        "view-referrals",
        "view-prescriptions",
        "view-laboratory-requests",
      ],
      ["record-diagnoses"]
    ),
  },
  {
    identifier: "front-desk",
    name: "Front desk",
    access: describeAccess(
      [
        "view-demographics",
        "edit-demographics",
        "search-patients",
        "view-referrals",
      ],
      ["view-history"]
    ),
  },
  {
    identifier: "cashier",
    name: "Cashier",
    access: describeAccess(
      [
        "search-patients",
        "create-invoices",
        "collect-payments",
        "issue-receipts",
        "manage-prices",
      ],
      ["view-history"]
    ),
  },
  {
    identifier: "laboratory-staff",
    name: "Laboratory staff",
    access: describeAccess(
      [
        "search-patients",
        "view-laboratory-requests",
        "record-specimens",
        "enter-results",
        "release-results",
      ],
      ["view-demographics", "view-history"]
    ),
  },
  {
    identifier: "pharmacy",
    name: "Pharmacy",
    access: describeAccess(
      [
        "search-patients",
        "view-prescriptions",
        "review-prescriptions",
        "dispense",
      ],
      ["view-demographics", "view-history"]
    ),
  },
] as const;

/** A new custom role starts with no access to anything. */
export function createNoAccess() {
  return describeAccess([]);
}
