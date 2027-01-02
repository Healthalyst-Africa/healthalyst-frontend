import {
  ExpiredIcon,
  InvitationWithdrawnIcon,
  JoinedIcon,
  PendingIcon,
} from "@okrenahealth/icons";
import type { StatusPresentation } from "@okrenahealth/ui/types/status-tone";
import { ORGANIZATION_TYPE_LABELS } from "~/features/organization-oversight/config/organization-application-table";

export const ORGANIZATION_REGISTRATION_ENDPOINTS = {
  create: "/v1/admin/organizations",
  ownerInvitation: (organizationId: string) =>
    `/v1/admin/organizations/${encodeURIComponent(organizationId)}/owner-invitation`,
  resendOwnerInvitation: (organizationId: string) =>
    `/v1/admin/organizations/${encodeURIComponent(organizationId)}/owner-invitation/resend`,
  states: "/v1/reference/states",
  localGovernmentAreas: (stateCode: string) =>
    `/v1/reference/states/${encodeURIComponent(stateCode)}/lgas`,
} as const;

/** Only platform administrators may register an organisation. */
export const ORGANIZATION_REGISTRATION_ROLES: readonly string[] = [
  "SUPER_ADMIN",
  "PLATFORM_ADMIN",
];

/** Field limits from the Platform API's `CreateOrganizationBody`. */
export const ORGANIZATION_REGISTRATION_LIMITS = {
  organizationName: 200,
  emailAddress: 254,
  addressLine: 300,
  city: 100,
  localGovernmentArea: 100,
  facilityLicenceNumber: 100,
  ownerNamePart: 100,
  productsMinimum: 1,
  productsMaximum: 3,
  branchesMaximum: 50,
  noteMaximumLength: 2000,
  reasonMinimumLength: 5,
  reasonMaximumLength: 2000,
  /** The API sends an owner's invitation at most this many times. */
  invitationSendLimit: 5,
} as const;

export const CAC_NUMBER_PATTERN = /^(RC|BN|IT)?\s?\d{4,8}$/i;
export const INTERNATIONAL_PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;

export const REGISTRATION_ORGANIZATION_TYPES = [
  "CLINIC",
  "HOSPITAL",
  "SPECIALIST_CLINIC",
  "DIAGNOSTIC_CENTRE",
  "LABORATORY",
  "IMAGING_CENTRE",
  "PHARMACY",
  "MULTI_BRANCH_GROUP",
] as const satisfies readonly (keyof typeof ORGANIZATION_TYPE_LABELS)[];

export const REGISTRATION_ORGANIZATION_TYPE_OPTIONS =
  REGISTRATION_ORGANIZATION_TYPES.map((organizationType) => ({
    value: organizationType,
    label: ORGANIZATION_TYPE_LABELS[organizationType],
  }));

/** All product codes available for super-admin registration. */
export const REGISTRATION_PRODUCT_CODES = [
  "HEALTHSCHEDULE",
  "DENTALFLOW",
  "LABCONNECT",
  "PHARMADESK",
  "IMAGINGHUB",
  "MEDSUPPLY",
  "OKRONAWALLET",
] as const;

/**
 * What staff confirm they checked before registering, as for an approval.
 * The API refuses the registration unless all four are confirmed.
 */
export const REGISTRATION_CHECKLIST_ITEMS = [
  { name: "cacVerified", label: "CAC registration checked" },
  { name: "facilityLicenceVerified", label: "Facility licence checked" },
  { name: "addressPlausible", label: "Address is plausible" },
  { name: "duplicateChecked", label: "Possible duplicates checked" },
] as const;

/** The order fields are checked in, so focus goes to the first problem. */
export const REGISTRATION_FIELD_ORDER = [
  "legalName",
  "tradingName",
  "type",
  "cacNumber",
  "facilityLicenceNo",
  "email",
  "phone",
  "addressLine",
  "city",
  "stateCode",
  "lga",
  "products",
  "ownerFirstName",
  "ownerLastName",
  "ownerEmail",
  "ownerPhone",
  "checklist",
  "note",
] as const;

export type RegistrationFieldName = (typeof REGISTRATION_FIELD_ORDER)[number];

/** API field paths, as in its validation errors, and the form field they belong to. */
export const REGISTRATION_FIELD_NAMES_BY_PATH: Record<
  string,
  RegistrationFieldName
> = {
  "organization.legalName": "legalName",
  "organization.tradingName": "tradingName",
  "organization.type": "type",
  "organization.cacNumber": "cacNumber",
  "organization.facilityLicenceNo": "facilityLicenceNo",
  "organization.email": "email",
  "organization.phone": "phone",
  "organization.addressLine": "addressLine",
  "organization.city": "city",
  "organization.stateCode": "stateCode",
  "organization.lga": "lga",
  products: "products",
  "owner.firstName": "ownerFirstName",
  "owner.lastName": "ownerLastName",
  "owner.email": "ownerEmail",
  "owner.phone": "ownerPhone",
  checklist: "checklist",
  note: "note",
};

export const REGISTRATION_FIELD_IDENTIFIER_PREFIX = "organization-registration";

export const REGISTRATION_ERROR_MESSAGES = {
  organizationExists:
    "An organisation with this CAC number or facility licence number is already on Okrena Health. Search the organisation list before registering it again.",
  unexpectedResponse:
    "Okrena Health answered in a way we did not expect. Check the organisation list before trying again.",
  createFallback:
    "We could not register this organisation. Your details are still here; try again.",
  statesFallback: "We could not load the list of states. Try again.",
  localGovernmentAreasFallback:
    "We could not load the local government areas for this state.",
} as const;

/** Where the owner's invitation stands. */
export const OWNER_INVITATION_STATUS_TAGS = {
  PENDING: {
    label: "Waiting for the owner",
    tone: "warning",
    icon: PendingIcon,
  },
  ACCEPTED: { label: "Accepted", tone: "positive", icon: JoinedIcon },
  REVOKED: {
    label: "Cancelled",
    tone: "neutral",
    icon: InvitationWithdrawnIcon,
  },
  EXPIRED: { label: "Expired", tone: "negative", icon: ExpiredIcon },
} as const satisfies Record<string, StatusPresentation>;

export const OWNER_INVITATION_DATE_FORMATTER = new Intl.DateTimeFormat(
  "en-NG",
  { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }
);

export const OWNER_INVITATION_ERROR_MESSAGES = {
  ownerExists:
    "This organisation already has an owner. To add another, use Assign an owner under Members.",
  resendFallback: "We could not resend the invitation. Try again.",
  inviteFallback: "We could not send the new invitation. Try again.",
} as const;
