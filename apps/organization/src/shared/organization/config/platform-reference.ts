/** Public reference lists the Platform API serves to forms. */
export const PLATFORM_REFERENCE_ENDPOINTS = {
  organizationTypes: "/v1/reference/organization-types",
  states: "/v1/reference/states",
} as const;

export const PLATFORM_REFERENCE_CONFIGURATION = {
  organizationTypesStaleTimeMilliseconds: 5 * 60 * 1000,
  statesStaleTimeMilliseconds: 60 * 60 * 1000,
  queryNamespace: "platform-reference",
} as const;

export const UNEXPECTED_REFERENCE_RESPONSE_MESSAGE =
  "We received an unexpected response from Okrena Health. Contact Okrena Health for help.";
