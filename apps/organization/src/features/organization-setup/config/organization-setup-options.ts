import { AllowedAccessIcon, NoAccessIcon } from "@okrenahealth/icons";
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

/**
 * The platform holds a permission or it does not: `RolePermission` is a join
 * table with no level on it, so there is no third state to show. An earlier
 * "Limited" mark could never have been saved.
 */
export const ACCESS_LEVELS = [
  {
    value: "ALLOW",
    label: "Allowed",
    icon: AllowedAccessIcon,
    tone: "positive",
  },
  { value: "NONE", label: "No access", icon: NoAccessIcon, tone: "neutral" },
] as const satisfies readonly AccessLevel[];

export type AccessLevelValue = (typeof ACCESS_LEVELS)[number]["value"];

export function isAccessLevelValue(value: string): value is AccessLevelValue {
  return ACCESS_LEVELS.some((level) => level.value === value);
}

/**
 * Permission codes read `namespace:action`, and the namespace is how the
 * matrix groups its rows. A namespace with no entry here falls back to its
 * own name, so a permission the platform adds still appears.
 */
export const PERMISSION_GROUP_LABELS: Readonly<Record<string, string>> = {
  org: "Organisation",
  branch: "Branches",
  staff: "Staff",
  role: "Roles and permissions",
  partner: "Partners",
  device: "Devices",
  audit: "Audit log",
  support: "Okrena Health support",
  subscription: "Plan and billing",
  patient: "Patients",
  note: "Clinical notes",
  order: "Orders and results",
  orderset: "Order sets",
  result: "Results",
  billing: "Billing and payments",
  sensitive: "Sensitive records",
  schedule: "Calendars",
  appointment: "Appointments",
  queue: "Queues",
  triage: "Triage",
  admission: "Admissions and beds",
  prescription: "Prescribing",
  medication: "Medicines",
  "record-request": "Patients' record requests",
  "shared-record": "Records shared by patients",
  report: "Statistical returns",
  formulary: "Paediatric dose guide",
  "theatre-store": "Theatre store",
};
