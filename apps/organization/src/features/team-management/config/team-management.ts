import type { StatusPresentation } from "@okrenahealth/ui/types/status-tone";
import {
  CustomIcon,
  ExpiredIcon,
  ExpiringSoonIcon,
  InvitationWithdrawnIcon,
  InvitedIcon,
  JoinedIcon,
  LockedIcon,
  MissingLicenceIcon,
  NotNeededIcon,
  NotVerifiedIcon,
  PauseIcon,
  PendingIcon,
  RemovedMemberIcon,
  VerifiedIcon,
} from "@okrenahealth/icons";

export const UNEXPECTED_TEAM_RESPONSE =
  "We received an unexpected team response from Okrena Health. Contact Okrena Health for help.";

export const TEAM_ENDPOINTS = {
  staff: "/v1/staff",
  invitations: "/v1/staff/invitations",
  bulkInvitations: "/v1/staff/invitations/bulk",
  roles: "/v1/roles",
  permissions: "/v1/permissions",
} as const;

export const TEAM_MEMBERS_QUERY_KEY = "platform-team-members";
export const TEAM_INVITATIONS_QUERY_KEY = "platform-team-invitations";
export const TEAM_ROLES_QUERY_KEY = "platform-team-roles";
export const TEAM_PERMISSIONS_QUERY_KEY = "platform-team-permissions";

/** Platform API permissions that unlock each part of the team pages. */
export const TEAM_PERMISSIONS = {
  readStaff: "staff:read",
  inviteStaff: "staff:invite",
  updateStaff: "staff:update",
  suspendStaff: "staff:suspend",
  removeStaff: "staff:remove",
  readRoles: "role:read",
  manageRoles: "role:manage",
  readBranches: "branch:read",
} as const;

export const TEAM_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Lagos",
});

/** Limits from the Platform API's staff, invitation and role bodies. */
export const TEAM_FIELD_LIMITS = {
  nameMaximumLength: 100,
  emailMaximumLength: 254,
  jobTitleMaximumLength: 100,
  licenceNumberMaximumLength: 60,
  verificationReferenceMaximumLength: 100,
  roleNameMaximumLength: 80,
  searchMinimumLength: 2,
  searchMaximumLength: 100,
  pageSize: 50,
  bulkInvitationMaximum: 200,
  /** Approval limits are sent in kobo; people enter naira. */
  approvalAmountMaximumKobo: 1_000_000_000,
  discountPercentMaximum: 100,
  emailChangeReasonMinimumLength: 5,
  emailChangeReasonMaximumLength: 500,
} as const;

/**
 * Why the API can refuse to change a member's sign-in email (`409`), worded
 * for the person asking.
 */
export const EMAIL_CHANGE_REFUSALS: Readonly<Record<string, string>> = {
  EMAIL_IN_USE:
    "Another Okrena Health account already uses that email address. Choose a different one.",
  EMAIL_UNCHANGED: "That is already their sign-in email address.",
  MEMBER_NOT_ACTIVE:
    "Only active members can have their email changed. For an invitation, cancel it and invite the new address.",
  EMAIL_CHANGE_NOT_ALLOWED:
    "They also work in another organisation or for Okrena Health, so Okrena Health support has to change their email. Contact Okrena Health support.",
  EMAIL_CHANGE_LIMIT:
    "This email has been changed 3 times today, which is the limit. Try again tomorrow.",
};

export type StaffMemberStatus = "INVITED" | "ACTIVE" | "SUSPENDED" | "REVOKED";
export type InvitationStatus = "PENDING" | "ACCEPTED" | "REVOKED" | "EXPIRED";
export type LicenceStatus =
  "NONE" | "MISSING" | "UNVERIFIED" | "VERIFIED" | "EXPIRING" | "EXPIRED";

export const STAFF_STATUS_PRESENTATION: Record<
  StaffMemberStatus,
  StatusPresentation
> = {
  INVITED: { label: "Invited", tone: "information", icon: InvitedIcon },
  ACTIVE: { label: "Active", tone: "positive", icon: JoinedIcon },
  SUSPENDED: { label: "Suspended", tone: "warning", icon: PauseIcon },
  REVOKED: { label: "Removed", tone: "negative", icon: RemovedMemberIcon },
};

export const INVITATION_STATUS_PRESENTATION: Record<
  InvitationStatus,
  StatusPresentation
> = {
  PENDING: { label: "Waiting", tone: "information", icon: PendingIcon },
  ACCEPTED: { label: "Accepted", tone: "positive", icon: JoinedIcon },
  REVOKED: { label: "Revoked", tone: "neutral", icon: InvitationWithdrawnIcon },
  EXPIRED: { label: "Expired", tone: "warning", icon: ExpiredIcon },
};

export const LICENCE_STATUS_PRESENTATION: Record<
  LicenceStatus,
  StatusPresentation & { description: string }
> = {
  NONE: {
    label: "Not needed",
    tone: "neutral",
    icon: NotNeededIcon,
    description: "This person's roles do not include clinical work.",
  },
  MISSING: {
    label: "Missing",
    tone: "negative",
    icon: MissingLicenceIcon,
    description:
      "This person has clinical permissions but no practising licence on record.",
  },
  UNVERIFIED: {
    label: "Not checked",
    tone: "highlight",
    icon: NotVerifiedIcon,
    description:
      "A licence is on record but nobody has confirmed it with the regulator yet.",
  },
  VERIFIED: {
    label: "Verified",
    tone: "positive",
    icon: VerifiedIcon,
    description: "The licence was confirmed and is current.",
  },
  EXPIRING: {
    label: "Expiring soon",
    tone: "warning",
    icon: ExpiringSoonIcon,
    description: "The licence expires within 30 days.",
  },
  EXPIRED: {
    label: "Expired",
    tone: "negative",
    icon: ExpiredIcon,
    description:
      "The licence has expired, so this person's clinical permissions are paused.",
  },
};

/** Status filters people can choose on the team list. */
export const STAFF_STATUS_FILTER_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "REVOKED", label: "Removed" },
] as const;

export const LICENCE_BODY_OPTIONS = [
  { value: "MDCN", label: "Medical and Dental Council of Nigeria (MDCN)" },
  { value: "NMCN", label: "Nursing and Midwifery Council of Nigeria (NMCN)" },
  { value: "PCN", label: "Pharmacy Council of Nigeria (PCN)" },
  {
    value: "MLSCN",
    label: "Medical Laboratory Science Council of Nigeria (MLSCN)",
  },
  {
    value: "RRBN",
    label: "Radiographers Registration Board of Nigeria (RRBN)",
  },
  { value: "OTHER", label: "Another regulator" },
] as const;

export const LICENCE_VERIFICATION_METHOD_OPTIONS = [
  {
    value: "REGISTRY_CHECK",
    label: "Found on the regulator's register",
  },
  { value: "CERTIFICATE_SEEN", label: "Original certificate seen" },
] as const;

export const SPECIALTY_OPTIONS = [
  { value: "GENERAL_PRACTICE", label: "General practice" },
  { value: "FAMILY_MEDICINE", label: "Family medicine" },
  { value: "INTERNAL_MEDICINE", label: "Internal medicine" },
  { value: "PAEDIATRICS", label: "Paediatrics" },
  { value: "OBSTETRICS_GYNAECOLOGY", label: "Obstetrics and gynaecology" },
  { value: "GENERAL_SURGERY", label: "General surgery" },
  { value: "ORTHOPAEDICS", label: "Orthopaedics" },
  { value: "CARDIOLOGY", label: "Cardiology" },
  { value: "NEUROLOGY", label: "Neurology" },
  { value: "PSYCHIATRY", label: "Psychiatry" },
  { value: "OPHTHALMOLOGY", label: "Ophthalmology" },
  { value: "ENT", label: "Ear, nose and throat" },
  { value: "DERMATOLOGY", label: "Dermatology" },
  { value: "ANAESTHESIA", label: "Anaesthesia" },
  { value: "EMERGENCY_MEDICINE", label: "Emergency medicine" },
  { value: "RADIOLOGY", label: "Radiology" },
  { value: "PATHOLOGY", label: "Pathology" },
  { value: "COMMUNITY_MEDICINE", label: "Community medicine" },
  { value: "DENTISTRY", label: "Dentistry" },
  { value: "NURSING", label: "Nursing" },
  { value: "MIDWIFERY", label: "Midwifery" },
  { value: "PHARMACY", label: "Pharmacy" },
  { value: "LABORATORY_SCIENCE", label: "Laboratory science" },
  { value: "PHYSIOTHERAPY", label: "Physiotherapy" },
  { value: "NUTRITION", label: "Nutrition" },
  { value: "OTHER", label: "Other specialty" },
] as const;

export type SpecialtyCode = (typeof SPECIALTY_OPTIONS)[number]["value"];
export type LicenceBodyCode = (typeof LICENCE_BODY_OPTIONS)[number]["value"];
export type LicenceVerificationMethod =
  (typeof LICENCE_VERIFICATION_METHOD_OPTIONS)[number]["value"];

/**
 * Areas of the permission catalogue, in the order the role editor shows them.
 * A permission belongs to the area named before its colon.
 */
export const PERMISSION_AREAS = [
  { prefix: "org", label: "Organisation" },
  { prefix: "branch", label: "Branches" },
  { prefix: "staff", label: "Team" },
  { prefix: "role", label: "Roles" },
  { prefix: "partner", label: "Partners" },
  { prefix: "device", label: "Devices" },
  { prefix: "audit", label: "Audit log" },
  { prefix: "support", label: "Support" },
  { prefix: "subscription", label: "Subscription" },
  { prefix: "patient", label: "Patients" },
  { prefix: "schedule", label: "Schedule" },
  { prefix: "appointment", label: "Appointments" },
  { prefix: "queue", label: "Queue" },
  { prefix: "triage", label: "Triage" },
] as const;

/** Whether a role came with Okrena Health or was made by the organisation. */
export const ROLE_TYPE_TAGS = {
  preset: { label: "Preset", tone: "neutral", icon: LockedIcon },
  custom: { label: "Custom", tone: "information", icon: CustomIcon },
} as const satisfies Record<string, StatusPresentation>;
